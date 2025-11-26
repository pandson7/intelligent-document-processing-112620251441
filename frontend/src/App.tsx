import React, { useState } from 'react';
import axios from 'axios';
import './App.css';

const API_BASE_URL = 'https://docxlzb6g8.execute-api.us-east-1.amazonaws.com/prod';

interface ProcessingResult {
  documentId: string;
  fileName: string;
  status: string;
  uploadTimestamp: number;
  ocrResults?: any;
  classification?: string;
  summary?: string;
  processingTimestamp?: number;
  errorMessage?: string;
}

function App() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [documentId, setDocumentId] = useState<string | null>(null);
  const [result, setResult] = useState<ProcessingResult | null>(null);
  const [polling, setPolling] = useState(false);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const validTypes = ['image/jpeg', 'image/png', 'application/pdf'];
      if (validTypes.includes(file.type)) {
        setSelectedFile(file);
        setResult(null);
        setDocumentId(null);
      } else {
        alert('Please select a JPEG, PNG, or PDF file.');
      }
    }
  };

  const uploadFile = async () => {
    if (!selectedFile) return;

    setUploading(true);
    try {
      // Get presigned URL
      const response = await axios.post(`${API_BASE_URL}/upload`, {
        fileName: selectedFile.name,
        fileType: selectedFile.type,
      });

      const { documentId: docId, uploadUrl } = response.data;
      setDocumentId(docId);

      // Upload file to S3
      await axios.put(uploadUrl, selectedFile, {
        headers: {
          'Content-Type': selectedFile.type,
        },
      });

      // Start polling for results
      startPolling(docId);
    } catch (error) {
      console.error('Upload failed:', error);
      alert('Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const startPolling = (docId: string) => {
    setPolling(true);
    const pollInterval = setInterval(async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/status/${docId}`);
        const data: ProcessingResult = response.data;
        setResult(data);

        if (data.status === 'completed' || data.status === 'failed') {
          clearInterval(pollInterval);
          setPolling(false);
        }
      } catch (error) {
        console.error('Polling failed:', error);
        clearInterval(pollInterval);
        setPolling(false);
      }
    }, 2000);
  };

  const formatOcrResults = (ocrResults: any) => {
    if (!ocrResults || typeof ocrResults !== 'object') return 'No OCR data available';
    
    return Object.entries(ocrResults).map(([key, value]) => (
      <div key={key} className="ocr-item">
        <strong>{key}:</strong> {String(value)}
      </div>
    ));
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>Intelligent Document Processing</h1>
        
        <div className="upload-section">
          <h2>Upload Document</h2>
          <input
            type="file"
            accept=".jpg,.jpeg,.png,.pdf"
            onChange={handleFileSelect}
            disabled={uploading || polling}
          />
          
          {selectedFile && (
            <div className="file-info">
              <p>Selected: {selectedFile.name} ({selectedFile.type})</p>
              <button 
                onClick={uploadFile} 
                disabled={uploading || polling}
                className="upload-btn"
              >
                {uploading ? 'Uploading...' : 'Upload & Process'}
              </button>
            </div>
          )}
        </div>

        {documentId && (
          <div className="status-section">
            <h2>Processing Status</h2>
            <p>Document ID: {documentId}</p>
            
            {polling && (
              <div className="loading">
                <p>Processing document... Please wait.</p>
                <div className="spinner"></div>
              </div>
            )}
            
            {result && (
              <div className="results">
                <div className="status-info">
                  <p><strong>Status:</strong> {result.status}</p>
                  <p><strong>File:</strong> {result.fileName}</p>
                  <p><strong>Uploaded:</strong> {new Date(result.uploadTimestamp).toLocaleString()}</p>
                  {result.processingTimestamp && (
                    <p><strong>Completed:</strong> {new Date(result.processingTimestamp).toLocaleString()}</p>
                  )}
                </div>

                {result.errorMessage && (
                  <div className="error">
                    <h3>Error:</h3>
                    <p>{result.errorMessage}</p>
                  </div>
                )}

                {result.ocrResults && (
                  <div className="ocr-results">
                    <h3>OCR Results (Key-Value Pairs):</h3>
                    <div className="ocr-data">
                      {formatOcrResults(result.ocrResults)}
                    </div>
                  </div>
                )}

                {result.classification && (
                  <div className="classification">
                    <h3>Document Classification:</h3>
                    <p className="classification-result">{result.classification}</p>
                  </div>
                )}

                {result.summary && (
                  <div className="summary">
                    <h3>Document Summary:</h3>
                    <p className="summary-text">{result.summary}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </header>
    </div>
  );
}

export default App;
