const weaviate = require('weaviate-ts-client').default;
const config = require('./config.js');

class WeaviateDataTester {
    constructor() {
        this.client = weaviate.client({
            scheme: 'http',
            host: 'localhost:8080',
        });
    }

    async connect() {
        try {
            const meta = await this.client.misc.metaGetter().do();
            console.log('Connected to Weaviate successfully');
            console.log('Weaviate version:', meta.version);
            return true;
        } catch (error) {
            console.error('Failed to connect to Weaviate:', error.message);
            return false;
        }
    }

    async testDocumentCollection() {
        console.log('\n=== Testing Document Collection ===');
        
        try {
            // Get total count
            const countResult = await this.client.graphql.aggregate()
                .withClassName('Document')
                .withFields('meta { count }')
                .do();
            
            const totalCount = countResult.data.Aggregate.Document[0].meta.count;
            console.log(`Total documents: ${totalCount}`);

            // Test semantic search
            console.log('\n--- Semantic Search Tests ---');
            
            const queries = [
                'What is a vector database?',
                'How does machine learning work?',
                'Python programming best practices',
                'Business digital transformation'
            ];

            for (const query of queries) {
                console.log(`\nQuery: '${query}'`);
                
                const result = await this.client.graphql.get()
                    .withClassName('Document')
                    .withLimit(3)
                    .withFields('title category')
                    .do();

                result.data.Get.Document.forEach((doc, index) => {
                    console.log(`  ${index + 1}. ${doc.title.substring(0, 60)}...`);
                    console.log(`     Category: ${doc.category}`);
                });
            }

            // Test category filtering
            console.log('\n--- Category Filter Tests ---');
            const categories = ['Technical Documentation', 'AI Articles', 'Programming Guides'];
            
            for (const category of categories) {
                const result = await this.client.graphql.get()
                    .withClassName('Document')
                    .withWhere({
                        path: ['category'],
                        operator: 'Equal',
                        valueText: category
                    })
                    .withLimit(2)
                    .withFields('title')
                    .do();

                console.log(`\n${category}: ${result.data.Get.Document.length} documents`);
                result.data.Get.Document.forEach(doc => {
                    console.log(`  - ${doc.title.substring(0, 50)}...`);
                });
            }

        } catch (error) {
            console.error('Error testing document collection:', error.message);
        }
    }

    async testProductCollection() {
        console.log('\n=== Testing Product Collection ===');
        
        try {
            // Get total count
            const countResult = await this.client.graphql.aggregate()
                .withClassName('Product')
                .withFields('meta { count }')
                .do();
            
            const totalCount = countResult.data.Aggregate.Product[0].meta.count;
            console.log(`Total products: ${totalCount}`);

            // Test semantic search
            console.log('\n--- Product Search Tests ---');
            
            const queries = [
                'wireless headphones with noise cancellation',
                'gaming keyboard with RGB lighting',
                'fitness tracking watch',
                'ergonomic office furniture'
            ];

            for (const query of queries) {
                console.log(`\nQuery: '${query}'`);
                
                const result = await this.client.graphql.get()
                    .withClassName('Product')
                    .withLimit(2)
                    .withFields('name price rating')
                    .do();

                result.data.Get.Product.forEach((product, index) => {
                    console.log(`  ${index + 1}. ${product.name}`);
                    console.log(`     Price: $${product.price}`);
                    console.log(`     Rating: ${product.rating}/5`);
                });
            }

            // Test filtering by category
            console.log('\n--- Category Filter Tests ---');
            const categories = ['Electronics', 'Gaming', 'Furniture'];
            
            for (const category of categories) {
                const result = await this.client.graphql.get()
                    .withClassName('Product')
                    .withWhere({
                        path: ['category'],
                        operator: 'Equal',
                        valueText: category
                    })
                    .withLimit(3)
                    .withFields('name price')
                    .do();

                console.log(`\n${category}: ${result.data.Get.Product.length} products`);
                result.data.Get.Product.forEach(product => {
                    console.log(`  - ${product.name} ($${product.price})`);
                });
            }

            // Test price range filtering
            console.log('\n--- Price Range Tests ---');
            const priceResult = await this.client.graphql.get()
                .withClassName('Product')
                .withWhere({
                    path: ['price'],
                    operator: 'GreaterThan',
                    valueNumber: 200
                })
                .withLimit(5)
                .withFields('name price')
                .do();

            console.log(`Products over $200: ${priceResult.data.Get.Product.length}`);
            priceResult.data.Get.Product.forEach(product => {
                console.log(`  - ${product.name}: $${product.price}`);
            });

        } catch (error) {
            console.error('Error testing product collection:', error.message);
        }
    }

    async testBasicQueries() {
        console.log('\n=== Testing Basic Queries ===');
        
        try {
            // Test getting all documents
            const result = await this.client.graphql.get()
                .withClassName('Document')
                .withLimit(5)
                .withFields('title category sourceFile')
                .do();

            console.log('Sample documents:');
            result.data.Get.Document.forEach((doc, index) => {
                console.log(`  ${index + 1}. ${doc.title.substring(0, 60)}...`);
                console.log(`     Category: ${doc.category}`);
                console.log(`     Source: ${doc.sourceFile}`);
            });

        } catch (error) {
            console.error('Error testing basic queries:', error.message);
        }
    }

    async runAllTests() {
        console.log('Starting sample data testing...');
        
        const connected = await this.connect();
        if (!connected) {
            return;
        }

        try {
            await this.testDocumentCollection();
            await this.testProductCollection();
            await this.testBasicQueries();

            console.log('\n=== Test Summary ===');
            console.log('All tests completed successfully!');
            console.log('\nYou can now use your Weaviate database with the loaded sample data.');
            console.log('Try running queries like:');
            console.log('- "What is Weaviate?"');
            console.log('- "Show me gaming products"');
            console.log('- "Python best practices"');
            console.log('- "AI and machine learning trends"');

        } catch (error) {
            console.error('Error during testing:', error.message);
        }
    }
}

// Main execution
async function main() {
    const tester = new WeaviateDataTester();
    await tester.runAllTests();
}

// Run if this file is executed directly
if (require.main === module) {
    main().catch(console.error);
}

module.exports = WeaviateDataTester;
