import { useFavorite } from "@/context/FavoriteContext";

export default function FavoriteButton({
  base,
  quote,
}: {
  base: string;
  quote: string;
}) {
  const { addFavorite, togglePair } = useFavorite();
  const active = addFavorite(base, quote);

  return (
    <button
      type="button"
      onClick={() => togglePair(base, quote)}
      aria-pressed={active}
      aria-label={`Favorite ${base}/${quote}`}
    >
      {active ? "★" : "☆"}
    </button>
  );
}
