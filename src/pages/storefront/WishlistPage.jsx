import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useWishlist } from '../../context/WishlistContext';
import { fetchStorefrontCatalog } from '../../services/storefrontService';
import ProductCard from '../../components/common/ProductCard';

export default function WishlistPage() {
  const { wishlistIds } = useWishlist();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStorefrontCatalog().then((res) => {
      setProducts(res.products || []);
      setLoading(false);
    });
  }, []);

  const wishlisted = products.filter((p) => wishlistIds.includes(p.id));

  return (
    <div className="bg-ivory py-12 md:py-16">
      <div className="container-luxury">
        <div className="mb-8 border-b border-border-light pb-5">
          <p className="eyebrow-luxury text-gold-hover">Saved Scents</p>
          <h1 className="mt-1 font-serif text-4xl font-medium">
            Your Fragrance <span className="italic text-gold-hover">Wishlist</span>
          </h1>
        </div>

        {loading ? (
          <div className="h-64 animate-pulse rounded-card bg-ivory-sand" />
        ) : wishlisted.length === 0 ? (
          <div className="rounded-card border border-border-light bg-ivory-surface p-14 text-center space-y-4">
            <Heart className="mx-auto h-12 w-12 text-ink-muted" strokeWidth={1.2} />
            <h2 className="font-serif text-3xl">Your wishlist is empty</h2>
            <p className="text-sm text-ink-secondary">
              Tap the heart icon on any bottle to save your favorite fragrances.
            </p>
            <Link to="/shop" className="btn-gold">
              Explore Collection
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:gap-5">
            {wishlisted.map((product) => (
              <ProductCard key={product.id} product={product} variant="light" />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
