import { motion } from "framer-motion";

const sortLabels = {
  preference: "선호도순",
  date: "투고 날짜순",
  views: "조회수순",
};

export const sortModes = ["preference", "date", "views"];

export function getSortLabel(sortMode) {
  return sortLabels[sortMode] || sortLabels.preference;
}

export default function SortTabs({ sortMode, onSortChange }) {
  return (
    <div className="song-sort-tabs flex items-center gap-2">
      <span className="song-sort-caption">정렬</span>
      {sortModes.map((mode) => (
        <motion.button
          type="button"
          className={`song-sort-tab ${sortMode === mode ? "is-active" : ""}`}
          onClick={() => onSortChange(mode)}
          whileTap={{ scale: 0.96 }}
          key={mode}
        >
          {sortLabels[mode]}
        </motion.button>
      ))}
    </div>
  );
}
