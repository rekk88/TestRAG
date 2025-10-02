# Weaviate RAG System

A comprehensive Retrieval-Augmented Generation (RAG) system built with Weaviate vector database and Cursor AI integration.

## 🚀 Features

- **Vector Database**: Powered by Weaviate for efficient semantic search
- **AI Integration**: Uses Cursor API for intelligent text generation
- **Sample Data**: Pre-loaded with diverse content for testing
- **Node.js & Python**: Dual language support for flexibility
- **RAG Pipeline**: Complete retrieval-augmented generation workflow

## 📁 Project Structure

```
weviate/
├── RAG/                          # Main RAG system directory
│   ├── config.js                 # Configuration file with Cursor API key
│   ├── start.py                  # Python RAG starter script
│   ├── loadSampleData.js         # Node.js data loader
│   ├── testSampleData.js         # Data testing script
│   └── documents/                # Sample data files
│       ├── technical_docs.txt    # Technical documentation
│       ├── ai_articles.txt       # AI/ML articles
│       ├── programming_guides.txt # Programming best practices
│       ├── business_insights.txt # Business technology insights
│       ├── qa_pairs.txt          # Question-answer pairs
│       ├── sample_products.json  # Product data
│       └── sample_users.json     # User profiles
├── docker-compose.yml            # Docker configuration
├── Dockerfile                    # Docker setup
├── package.json                  # Node.js dependencies
└── README.md                     # This file
```

## 🛠️ Setup

### Prerequisites

- Node.js (v14 or higher)
- Python 3.8+
- Docker (for Weaviate)
- Cursor API key

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/rekk88/TestRAG.git
   cd TestRAG
   ```

2. **Install Node.js dependencies**
   ```bash
   npm install
   ```

3. **Start Weaviate with Docker**
   ```bash
   docker-compose up -d
   ```

4. **Configure API Key**
   - Update `RAG/config.js` with your Cursor API key
   - The configuration is already set up for Cursor integration

5. **Load Sample Data**
   ```bash
   cd RAG
   node loadSampleData.js
   ```

## 🧪 Testing

Run the test suite to verify everything is working:

```bash
cd RAG
node testSampleData.js
```

This will test:
- ✅ Weaviate connection
- ✅ Document collection (30 items)
- ✅ Product collection (10 items)
- ✅ Category filtering
- ✅ Price range queries
- ✅ Basic queries

## 📊 Sample Data

The system comes pre-loaded with:

- **30 Documents** across 5 categories:
  - Technical Documentation
  - AI Articles
  - Programming Guides
  - Business Insights
  - Q&A Pairs

- **10 Products** with detailed information:
  - Electronics, Gaming, Furniture categories
  - Price ranges, ratings, features
  - Structured JSON data

## 🔧 Usage

### Python RAG System
```bash
cd RAG
python start.py
```

### Node.js Data Management
```bash
cd RAG
node loadSampleData.js    # Load data
node testSampleData.js    # Test queries
```

## 🏗️ Architecture

- **Vector Database**: Weaviate for semantic search
- **AI Provider**: Cursor API for text generation
- **Data Processing**: Automatic text chunking and vectorization
- **Query Interface**: GraphQL and REST APIs
- **Languages**: Node.js and Python support

## 🔑 Configuration

Key configuration in `RAG/config.js`:

```javascript
module.exports = {
  cursor: {
    apiKey: 'your-cursor-api-key',
    model: 'gpt-4',
    maxTokens: 1000,
    temperature: 0.7
  },
  weaviate: {
    url: 'http://localhost:8080',
    className: 'Document',
    vectorizer: 'none'
  }
};
```

## 📈 Performance

- **Fast Queries**: Optimized for sub-second response times
- **Scalable**: Handles thousands of documents efficiently
- **Memory Efficient**: Smart chunking and indexing
- **Real-time**: Live updates and queries

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📝 License

This project is open source and available under the [MIT License](LICENSE).

## 🆘 Support

For issues and questions:
- Create an issue in this repository
- Check the documentation in the `RAG/documents/` folder
- Review the test files for usage examples

## 🔄 Recent Updates

- ✅ Switched from OpenAI to Cursor API
- ✅ Added comprehensive sample data
- ✅ Implemented Node.js data loader
- ✅ Created testing framework
- ✅ Updated configuration system

---

**Built with ❤️ using Weaviate, Cursor AI, and modern web technologies.**