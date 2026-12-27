import { useFavorite } from "../context/FavoriteContext";

export default function Favorites() {
  const { favorite, loading, deleteFavoritePair } = useFavorite();

  if (loading) return <p>Loading...</p>;
  if (favorite.length === 0)
    return (
      <p className="bg-[#171719] border border-[#171719]/30 rounded-4xl text-white uppercase font-bold w-85 h-40 flex items-center justify-center md:w-300 mx-auto">
        No favorites yet.
      </p>
    );

  return (
    <ul className="bg-[#171719] rounded-4xl text-black items-center uppercase font-bold w-85 h-40 md:h-full md:p-5 flex flex-col gap-2 md:items-start justify-center md:w-300 mx-auto">
      <h3 className="text-bold text-[15px] text-white">
        Your Favorite CurrencyPairs
      </h3>
      {favorite.map((f) => (
        <li
          key={f._id}
          className="flex w-75 md:w-full bg-[#202022] border border-white/10 md:py-3 rounded-sm p-2 md:rounded-2xl text-white md:px-5 justify-between items-center"
        >
          {f.base}/{f.quote}
          <button
            type="button"
            onClick={() => deleteFavoritePair(f._id)}
            className="bg-white rounded-sm py-1 px-2 text-[16px] text-black  hover:bg-black hover:text-white cursor-pointer"
          >
            Remove
          </button>
        </li>
      ))}
    </ul>
  );
}
