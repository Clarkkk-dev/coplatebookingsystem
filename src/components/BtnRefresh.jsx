import { LuRefreshCcw } from "react-icons/lu";

const BtnRefresh = ({ onRefresh, loading }) => {
  return (
    <button
      onClick={onRefresh}
      disabled={loading}
      className="transition disabled:opacity-50"
      title="Refresh"
    >
      <LuRefreshCcw
        className={`text-xl ${
          loading ? "animate-spin" : ""
        }`}
      />
    </button>
  );
};

export default BtnRefresh;