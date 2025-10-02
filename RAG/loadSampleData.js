const weaviate = require('weaviate-ts-client').default;
const fs = require('fs');
const path = require('path');

// Load configuration
const config = require('./config.js');

class WeaviateDataLoader {
    constructor() {
        this.client = weaviate.client({
            scheme: 'http',
            host: 'localhost:8080',
        });
        this.documentsDir = path.join(__dirname, 'documents');
    }

    async connect() {
        try {
            // Test connection
            const meta = await this.client.misc.metaGetter().do();
            console.log('Connected to Weaviate successfully');
            console.log('Weaviate version:', meta.version);
            return true;
        } catch (error) {
            console.error('Failed to connect to Weaviate:', error.message);
            return false;
        }
    }

    async createDocumentSchema() {
        try {
            // Check if class already exists
            const existingClasses = await this.client.schema.getter().do();
            const documentClassExists = existingClasses.classes.some(cls => cls.class === 'Document');
            
            if (documentClassExists) {
                console.log('Document class already exists');
                return;
            }

            // Create Document class
            const documentClass = {
                class: 'Document',
                description: 'Documents for RAG system',
                vectorizer: 'none',
                properties: [
                    {
                        name: 'title',
                        dataType: ['text'],
                        description: 'Title of the document'
                    },
                    {
                        name: 'content',
                        dataType: ['text'],
                        description: 'Main content of the document'
                    },
                    {
                        name: 'category',
                        dataType: ['text'],
                        description: 'Category or type of document'
                    },
                    {
                        name: 'sourceFile',
                        dataType: ['text'],
                        description: 'Source file name'
                    },
                    {
                        name: 'tags',
                        dataType: ['text[]'],
                        description: 'Tags associated with the document'
                    }
                ]
            };

            await this.client.schema.classCreator().withClass(documentClass).do();
            console.log('Document class created successfully');
        } catch (error) {
            console.error('Error creating document schema:', error.message);
        }
    }

    async createProductSchema() {
        try {
            // Check if class already exists
            const existingClasses = await this.client.schema.getter().do();
            const productClassExists = existingClasses.classes.some(cls => cls.class === 'Product');
            
            if (productClassExists) {
                console.log('Product class already exists');
                return;
            }

            // Create Product class
            const productClass = {
                class: 'Product',
                description: 'Product information for e-commerce',
                vectorizer: 'none',
                properties: [
                    {
                        name: 'name',
                        dataType: ['text'],
                        description: 'Product name'
                    },
                    {
                        name: 'description',
                        dataType: ['text'],
                        description: 'Product description'
                    },
                    {
                        name: 'category',
                        dataType: ['text'],
                        description: 'Product category'
                    },
                    {
                        name: 'brand',
                        dataType: ['text'],
                        description: 'Product brand'
                    },
                    {
                        name: 'price',
                        dataType: ['number'],
                        description: 'Product price'
                    },
                    {
                        name: 'rating',
                        dataType: ['number'],
                        description: 'Product rating'
                    },
                    {
                        name: 'features',
                        dataType: ['text[]'],
                        description: 'Product features'
                    },
                    {
                        name: 'tags',
                        dataType: ['text[]'],
                        description: 'Product tags'
                    }
                ]
            };

            await this.client.schema.classCreator().withClass(productClass).do();
            console.log('Product class created successfully');
        } catch (error) {
            console.error('Error creating product schema:', error.message);
        }
    }

    splitTextIntoChunks(text, maxChunkSize = 1000, overlap = 200) {
        if (text.length <= maxChunkSize) {
            return [text];
        }

        const chunks = [];
        let start = 0;

        while (start < text.length) {
            let end = start + maxChunkSize;

            // Try to break at sentence boundary
            if (end < text.length) {
                for (let i = end; i > Math.max(start + maxChunkSize - 100, start); i--) {
                    if (['.', '!', '?'].includes(text[i])) {
                        end = i + 1;
                        break;
                    }
                }
            }

            const chunk = text.slice(start, end).trim();
            if (chunk) {
                chunks.push(chunk);
            }

            start = end - overlap;
            if (start >= text.length) break;
        }

        return chunks;
    }

    extractTagsFromContent(content) {
        const keywords = [];
        const techTerms = [
            'python', 'javascript', 'ai', 'machine learning', 'vector', 'database',
            'weaviate', 'rag', 'embedding', 'search', 'api', 'cloud', 'docker',
            'programming', 'development', 'web', 'mobile', 'data', 'analytics'
        ];

        const contentLower = content.toLowerCase();
        for (const term of techTerms) {
            if (contentLower.includes(term)) {
                keywords.push(term);
            }
        }

        return keywords.slice(0, 10); // Limit to 10 tags
    }

    async loadTextDocuments() {
        console.log('\n=== Loading Text Documents ===');
        
        const documentFiles = {
            'technical_docs.txt': 'Technical Documentation',
            'ai_articles.txt': 'AI Articles',
            'programming_guides.txt': 'Programming Guides',
            'business_insights.txt': 'Business Insights',
            'qa_pairs.txt': 'Q&A Pairs'
        };

        let totalLoaded = 0;

        for (const [filename, category] of Object.entries(documentFiles)) {
            const filePath = path.join(this.documentsDir, filename);
            
            if (!fs.existsSync(filePath)) {
                console.log(`File not found: ${filename}`);
                continue;
            }

            try {
                const content = fs.readFileSync(filePath, 'utf8');
                const chunks = this.splitTextIntoChunks(content, 1000, 200);
                
                for (let i = 0; i < chunks.length; i++) {
                    const chunk = chunks[i];
                    const lines = chunk.trim().split('\n');
                    const title = lines[0] ? lines[0].substring(0, 100) : filename.replace('.txt', '');
                    const tags = this.extractTagsFromContent(chunk);

                    await this.client.data.creator()
                        .withClassName('Document')
                        .withProperties({
                            title: title,
                            content: chunk,
                            category: category,
                            sourceFile: filename,
                            tags: tags
                        })
                        .do();

                    totalLoaded++;
                }

                console.log(`Loaded ${chunks.length} chunks from ${filename}`);
            } catch (error) {
                console.error(`Error loading ${filename}:`, error.message);
            }
        }

        return totalLoaded;
    }

    async loadProducts() {
        console.log('\n=== Loading Products ===');
        
        const productsPath = path.join(this.documentsDir, 'sample_products.json');
        
        if (!fs.existsSync(productsPath)) {
            console.log('Products JSON file not found');
            return 0;
        }

        try {
            const productsData = fs.readFileSync(productsPath, 'utf8');
            const products = JSON.parse(productsData);
            
            let loadedCount = 0;

            for (const product of products) {
                await this.client.data.creator()
                    .withClassName('Product')
                    .withProperties({
                        name: product.name || '',
                        description: product.description || '',
                        category: product.category || '',
                        brand: product.brand || '',
                        price: product.price || 0,
                        rating: product.rating || 0,
                        features: product.features || [],
                        tags: product.tags || []
                    })
                    .do();

                loadedCount++;
            }

            console.log(`Loaded ${loadedCount} products`);
            return loadedCount;
        } catch (error) {
            console.error('Error loading products:', error.message);
            return 0;
        }
    }

    async testData() {
        console.log('\n=== Testing Loaded Data ===');
        
        try {
            // Test Document collection
            const documentCount = await this.client.graphql.aggregate()
                .withClassName('Document')
                .withFields('meta { count }')
                .do();

            console.log(`Documents in database: ${documentCount.data.Aggregate.Document[0].meta.count}`);

            // Test Product collection
            const productCount = await this.client.graphql.aggregate()
                .withClassName('Product')
                .withFields('meta { count }')
                .do();

            console.log(`Products in database: ${productCount.data.Aggregate.Product[0].meta.count}`);

            // Test basic query
            console.log('\n--- Testing Basic Query ---');
            const searchResult = await this.client.graphql.get()
                .withClassName('Document')
                .withLimit(3)
                .withFields('title category')
                .do();

            console.log('Sample documents:');
            searchResult.data.Get.Document.forEach((doc, index) => {
                console.log(`${index + 1}. ${doc.title} (${doc.category})`);
            });

        } catch (error) {
            console.error('Error testing data:', error.message);
        }
    }

    async loadAllData() {
        console.log('Starting sample data loading process...');
        
        // Connect to Weaviate
        const connected = await this.connect();
        if (!connected) {
            return;
        }

        try {
            // Create schemas
            await this.createDocumentSchema();
            await this.createProductSchema();

            // Load data
            const docCount = await this.loadTextDocuments();
            const productCount = await this.loadProducts();

            console.log(`\n=== Loading Complete ===`);
            console.log(`Documents loaded: ${docCount}`);
            console.log(`Products loaded: ${productCount}`);
            console.log(`Total items loaded: ${docCount + productCount}`);

            // Test the loaded data
            await this.testData();

        } catch (error) {
            console.error('Error during data loading:', error.message);
        }
    }
}

// Main execution
async function main() {
    const loader = new WeaviateDataLoader();
    await loader.loadAllData();
}

// Run if this file is executed directly
if (require.main === module) {
    main().catch(console.error);
}

module.exports = WeaviateDataLoader;
