import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { Search } from 'lucide-react';
import ProductCard from '../components/ProductCard';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [error, setError] = useState('');
  const [searchParams, setSearchParams] = useSearchParams();
  const category = searchParams.get('category') || '';
  const search = searchParams.get('search') || '';
  const [query, setQuery] = useState(search);

  useEffect(() => {
    setQuery(search);
  }, [search]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const params = new URLSearchParams();
        if (category) params.set('category', category);
        if (search) params.set('search', search);
        const { data } = await axios.get(
          `http://localhost:5000/api/products?${params.toString()}`
        );
        setProducts(data);
        setError('');
      } catch (err) {
        setError('Could not load products. Make sure backend is running on port 5000.');
        console.error(err);
      }
    };
    fetchProducts();
  }, [category, search]);

  const handleSearch = (e) => {
    e.preventDefault();
    const next = new URLSearchParams(searchParams);
    const q = query.trim();
    if (q) next.set('search', q);
    else next.delete('search');
    setSearchParams(next);
  };

  return (
    <div className="max-w-7xl mx-auto py-8 px-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold">
          {search ? `Search: "${search}"` : category || 'All Products'}
        </h1>
        <form
          onSubmit={handleSearch}
          className="flex items-center bg-white border rounded-full px-3 py-2 w-full sm:w-80"
        >
          <Search size={18} className="text-gray-500" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products..."
            className="outline-none px-2 text-sm w-full"
          />
        </form>
      </div>

      {error && <div className="bg-red-50 text-red-600 p-4 rounded-lg mb-6">{error}</div>}
      {products.length === 0 && !error && <p className="text-gray-500">No products found.</p>}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {products.map((p) => (
          <ProductCard key={p._id} product={p} />
        ))}
      </div>
    </div>
  );
};

export default Products;