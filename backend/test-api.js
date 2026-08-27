const http = require('http');

const baseURL = 'http://localhost:5000';

function request(path) {
  return new Promise((resolve, reject) => {
    http.get(`${baseURL}${path}`, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        try {
          resolve({
            statusCode: res.statusCode,
            body: JSON.parse(data),
          });
        } catch (e) {
          resolve({
            statusCode: res.statusCode,
            body: data,
          });
        }
      });
    }).on('error', reject);
  });
}

async function runTests() {
  console.log('--- STARTING BACKEND INTEGRATION TESTS ---');

  // Test 1: Health
  const health = await request('/api/health');
  console.log('1. Health Check:', health.statusCode === 200 ? 'PASS' : 'FAIL', health.body);

  // Test 2: Categories
  const categories = await request('/api/products/categories');
  console.log(
    '2. Categories Count:',
    categories.body?.data?.length === 8 ? 'PASS (8 categories)' : 'FAIL',
    categories.body?.data?.map((c) => `${c.name}: ${c.count}`).join(', ')
  );

  // Test 3: Price Bounds
  const bounds = await request('/api/products/price-bounds');
  console.log('3. Price Bounds:', bounds.statusCode === 200 ? 'PASS' : 'FAIL', bounds.body?.data);

  // Test 4: Default Product List (Pagination)
  const defaultList = await request('/api/products?page=1&limit=12');
  console.log(
    '4. Default Product List:',
    defaultList.body?.data?.products?.length === 12 ? 'PASS (12 items)' : 'FAIL',
    'Total:',
    defaultList.body?.data?.pagination?.totalProducts
  );

  // Test 5: Category Filter (Electronics, Apparel)
  const catFilter = await request('/api/products?categories=Electronics,Apparel&limit=50');
  const catPass = catFilter.body?.data?.products?.every(
    (p) => p.category === 'Electronics' || p.category === 'Apparel'
  );
  console.log('5. Category Filter (Electronics, Apparel):', catPass ? 'PASS' : 'FAIL', `(${catFilter.body?.data?.products?.length} items)`);

  // Test 6: Price Range Filter (5000 to 30000)
  const priceFilter = await request('/api/products?minPrice=5000&maxPrice=30000&limit=50');
  const pricePass = priceFilter.body?.data?.products?.every(
    (p) => p.price >= 5000 && p.price <= 30000
  );
  console.log('6. Price Range Filter (5000 - 30000):', pricePass ? 'PASS' : 'FAIL', `(${priceFilter.body?.data?.products?.length} items)`);

  // Test 7: Star Rating Filter (>= 4.5)
  const ratingFilter = await request('/api/products?minRating=4.5&limit=50');
  const ratingPass = ratingFilter.body?.data?.products?.every((p) => p.rating >= 4.5);
  console.log('7. Star Rating Filter (>= 4.5):', ratingPass ? 'PASS' : 'FAIL', `(${ratingFilter.body?.data?.products?.length} items)`);

  // Test 8: Keyword Search ("Sony")
  const searchFilter = await request('/api/products?search=Sony');
  const searchPass = searchFilter.body?.data?.products?.every(
    (p) =>
      p.name.toLowerCase().includes('sony') ||
      p.description.toLowerCase().includes('sony') ||
      p.brand?.toLowerCase().includes('sony')
  );
  console.log('8. Keyword Search (Sony):', searchPass ? 'PASS' : 'FAIL', `(${searchFilter.body?.data?.products?.length} items)`);

  // Test 9: Combined Multi-Criteria Filter with Sort
  const combined = await request(
    '/api/products?categories=Electronics&minPrice=10000&maxPrice=100000&minRating=4.5&sort=price_asc'
  );
  const combinedProducts = combined.body?.data?.products || [];
  const combinedPass =
    combinedProducts.length > 0 &&
    combinedProducts.every(
      (p) => p.category === 'Electronics' && p.price >= 10000 && p.price <= 100000 && p.rating >= 4.5
    );
  console.log('9. Combined Filter (Electronics + ₹10k-₹100k + Rating >=4.5 + Price Asc):', combinedPass ? 'PASS' : 'FAIL', `(${combinedProducts.length} items)`);

  // Test 10: Single Product by ID
  if (defaultList.body?.data?.products?.[0]?._id) {
    const firstId = defaultList.body.data.products[0]._id;
    const single = await request(`/api/products/${firstId}`);
    console.log('10. Single Product Fetch:', single.statusCode === 200 && single.body?.data?._id === firstId ? 'PASS' : 'FAIL', single.body?.data?.name);
  }

  console.log('--- ALL INTEGRATION TESTS COMPLETED ---');
  process.exit(0);
}

runTests().catch((err) => {
  console.error('Test execution error:', err);
  process.exit(1);
});
