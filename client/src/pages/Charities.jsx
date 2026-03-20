import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCharities, selectCharity, unselectCharity } from '../features/charity/charitySlice';
import { fetchMe } from '../features/auth/authSlice';
import toast from 'react-hot-toast';

const Charities = () => {
  const dispatch = useDispatch();
  const { list: charities, loading, selecting } = useSelector((state) => state.charity);
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const [selectingId, setSelectingId] = useState(null);
  const [unselectingId, setUnselectingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    dispatch(fetchCharities());
  }, [dispatch]);

  const filteredCharities = charities.filter(c =>
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSelect = async (charityId) => {
    if (!isAuthenticated) return toast.error('Please log in to select a charity');
    if (user?.subscription?.status !== 'active') return toast.error('An active subscription is required');
    setSelectingId(charityId);
    try {
      await dispatch(selectCharity(charityId)).unwrap();
      await dispatch(fetchMe());
      toast.success('Charity selected successfully!');
    } catch (err) {
      toast.error(err || 'Failed to select charity');
    } finally {
      setSelectingId(null);
    }
  };

  const handleUnselect = async (charityId) => {
    setUnselectingId(charityId);
    try {
      await dispatch(unselectCharity()).unwrap();
      await dispatch(fetchMe());
      toast.success('Charity unselected. Your contribution will go to the featured pool.');
    } catch (err) {
      toast.error(err || 'Failed to unselect charity');
    } finally {
      setUnselectingId(null);
    }
  };

  const selectedCharityId = user?.charity?._id || user?.charity;
  const isSubscribed = isAuthenticated && user?.subscription?.status === 'active';

  return (
    <div className="py-12 bg-base-100 min-h-screen">
      <div className="container mx-auto px-4 max-w-6xl">

        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
          <div>
            <h1 className="text-4xl font-bold mb-2">Our Charity Partners</h1>
            <p className="text-neutral-400">Where your subscription makes a real difference.</p>
            {selectedCharityId ? (
              <p className="text-sm text-gold-400 mt-2">
                ✓ You are currently supporting:{' '}
                <span className="font-semibold">
                  {charities.find(c => c._id === selectedCharityId)?.name || 'a charity'}
                </span>
              </p>
            ) : isSubscribed ? (
              <p className="text-sm text-neutral-500 mt-2">
                No charity selected — contributions go to the featured pool.
              </p>
            ) : null}
          </div>
          <div className="w-full md:w-72">
            <input
              type="text"
              placeholder="Search charities..."
              className="input input-bordered w-full bg-base-200 border-white/10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="flex justify-center py-20">
            <span className="loading loading-spinner loading-lg text-primary"></span>
          </div>
        ) : filteredCharities.length === 0 ? (
          <div className="text-center py-20 glass-card">
            <p className="text-xl text-neutral-400">No charities found matching your search.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCharities.map(charity => {
              const isSelected = selectedCharityId === charity._id;
              const isLoadingThis = selectingId === charity._id;
              const isUnselectingThis = unselectingId === charity._id;

              return (
                <div
                  key={charity._id}
                  className={`glass-card overflow-hidden flex flex-col group transition-all duration-300 ${
                    isSelected
                      ? 'border-gold-500/60 ring-1 ring-gold-500/40'
                      : 'hover:border-gold-500/30'
                  }`}
                >
                  {/* Image */}
                  <div className="h-48 bg-base-300 relative overflow-hidden">
                    {charity.imageUrl ? (
                      <img
                        src={charity.imageUrl}
                        alt={charity.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-4xl text-neutral-600 font-bold gradient-navy">
                        {charity.name.charAt(0)}
                      </div>
                    )}
                    {charity.isFeatured && (
                      <div className="absolute top-2 right-2 bg-gold-500 text-navy-900 text-xs font-bold px-2 py-1 rounded">
                        Featured
                      </div>
                    )}
                    {isSelected && (
                      <div className="absolute top-2 left-2 bg-success text-white text-xs font-bold px-2 py-1 rounded flex items-center gap-1">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 00-1.414 0L8 12.586 4.707 9.293a1 1 0 00-1.414 1.414l4 4a1 1 0 001.414 0l8-8a1 1 0 000-1.414z" clipRule="evenodd" />
                        </svg>
                        Your Choice
                      </div>
                    )}
                  </div>

                  {/* Body */}
                  <div className="p-6 flex flex-col flex-grow">
                    <h3 className="text-xl font-bold mb-2 group-hover:text-gold-400 transition-colors">
                      {charity.name}
                    </h3>
                    <p className="text-neutral-400 text-sm mb-4 line-clamp-3 flex-grow">
                      {charity.description}
                    </p>

                    <div className="flex flex-col gap-2 mt-auto">
                      {charity.website && (
                        <a
                          href={charity.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-info text-sm hover:underline inline-flex items-center gap-1"
                        >
                          Visit Website
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                            <path d="M11 3a1 1 0 100 2h2.586l-6.293 6.293a1 1 0 101.414 1.414L15 6.414V9a1 1 0 102 0V4a1 1 0 00-1-1h-5z" />
                            <path d="M5 5a2 2 0 00-2 2v8a2 2 0 002 2h8a2 2 0 002-2v-3a1 1 0 10-2 0v3H5V7h3a1 1 0 000-2H5z" />
                          </svg>
                        </a>
                      )}

                      {/* Subscribed users — select or unselect */}
                      {isSubscribed && (
                        <div className="flex flex-col gap-2 mt-2">
                          {isSelected ? (
                            <>
                              <button disabled className="btn btn-sm btn-success w-full">
                                ✓ Selected
                              </button>
                              <button
                                onClick={() => handleUnselect(charity._id)}
                                disabled={isUnselectingThis || selecting}
                                className="btn btn-sm btn-outline btn-error w-full"
                              >
                                {isUnselectingThis
                                  ? <span className="loading loading-spinner loading-xs"></span>
                                  : 'Unselect'}
                              </button>
                            </>
                          ) : (
                            <button
                              onClick={() => handleSelect(charity._id)}
                              disabled={isLoadingThis || selecting}
                              className="btn btn-sm btn-outline btn-gold w-full"
                            >
                              {isLoadingThis
                                ? <span className="loading loading-spinner loading-xs"></span>
                                : 'Select This Charity'}
                            </button>
                          )}
                        </div>
                      )}

                      {isAuthenticated && !isSubscribed && (
                        <p className="text-xs text-neutral-500 mt-2 text-center">
                          Subscribe to select a charity
                        </p>
                      )}

                      {!isAuthenticated && (
                        <p className="text-xs text-neutral-500 mt-2 text-center">
                          Log in to select a charity
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Charities;