// RAG Configuration
module.exports = {
  // Cursor Configuration
  cursor: {
    apiKey: 'key_45324e3203871070faa439257324b2eda943ff53b1e05ee7c9f9009b1c302a58',
    model: 'gpt-4', // Default model for text generation
    maxTokens: 1000,
    temperature: 0.7
  },

  // Weaviate Configuration
  weaviate: {
    url: 'http://localhost:8080',
    className: 'Document', // Default class for RAG documents
    vectorizer: 'text2vec-transformers' // Use Cursor's transformer model
  },

  // RAG Pipeline Configuration
  rag: {
    chunkSize: 1000, // Size of text chunks for processing
    chunkOverlap: 200, // Overlap between chunks
    topK: 5, // Number of similar documents to retrieve
    similarityThreshold: 0.7 // Minimum similarity score
  }
};
