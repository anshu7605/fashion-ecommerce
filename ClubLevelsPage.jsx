import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import NavBar from "../layout/NavBar";
import Footer from "../layout/Footer";
import { calculateLoyalty } from "../utils/loyalty";

const LEVELS = Array.from({ length: 11 }, (_, level) => ({
  level,
  minSpend: level * 5000,
}));

const formatMoney = (n) => `₹${Number(n || 0).toFixed(0)}`;

const ClubLevelsPage = () => {
  const orders = (() => {
    try {
      return JSON.parse(localStorage.getItem("orders") || "[]");
    } catch {
      return [];
    }
  })();

  const loyalty = useMemo(() => calculateLoyalty(orders), [orders]);
  const totalSpent = loyalty.totalSpend;
  const points = loyalty.points;
  const currentLevel = loyalty.level;
  const nextLevel = Math.min(10, currentLevel + 1);
  const nextMilestone = nextLevel * 5000;
  const remaining = Math.max(0, nextMilestone - totalSpent);
  const currentBase = currentLevel * 5000;
  const span = 5000;
  const progressPercent =
    currentLevel >= 10
      ? 100
      : Math.max(0, Math.min(100, ((totalSpent - currentBase) / span) * 100));

  return (
    <>
      <NavBar />
      <div className="bg-linear-to-b from-gray-50 to-white">
        <div className="max-w-6xl mx-auto px-4 py-8">
          <div className="mb-6">
            <Link
              to="/admin"
              className="inline-flex items-center gap-2 text-sm text-gray-700 hover:text-black"
            >
              <span className="text-lg">‹</span> Back
            </Link>
            <h1 className="text-2xl font-bold mt-2">Maison Exclusive Club</h1>
            <p className="text-sm text-gray-600 mt-1">
              Track your shopping milestones from level 0 to 10.
            </p>
          </div>

          <div className="grid lg:grid-cols-[1.1fr,1fr] gap-6">
            <div className="bg-white border border-gray-100 shadow-sm rounded-2xl p-6">
              <div className="grid sm:grid-cols-3 gap-4">
                <div className="border rounded-xl p-4 bg-gray-50">
                  <p className="text-xs text-gray-500">Current Level</p>
                  <p className="text-2xl font-bold mt-1">{currentLevel}</p>
                </div>
                <div className="border rounded-xl p-4 bg-gray-50">
                  <p className="text-xs text-gray-500">Total Spent</p>
                  <p className="text-2xl font-bold mt-1">{formatMoney(totalSpent)}</p>
                </div>
                <div className="border rounded-xl p-4 bg-gray-50">
                  <p className="text-xs text-gray-500">Points</p>
                  <p className="text-2xl font-bold mt-1">{points}</p>
                </div>
              </div>
              <p className="text-xs text-gray-600 mt-3">
                Earned: {loyalty.earned} • Deducted on returns: {loyalty.deducted}
              </p>

              <div className="mt-6">
                <div className="flex justify-between text-sm mb-2">
                  <span>
                    Level {currentLevel} → Level {nextLevel}
                  </span>
                  <span>{progressPercent.toFixed(0)}%</span>
                </div>
                <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-black"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                {currentLevel < 10 ? (
                  <p className="text-sm text-gray-600 mt-3">
                    Shop {formatMoney(remaining)} more to reach Level {nextLevel}.
                  </p>
                ) : (
                  <p className="text-sm text-green-700 mt-3">
                    You have reached the highest level. Great job!
                  </p>
                )}
              </div>
            </div>

            <div className="bg-white border border-gray-100 shadow-sm rounded-2xl p-6">
              <h2 className="font-semibold mb-4">Level Milestones</h2>
              <div className="space-y-3 max-h-[420px] overflow-auto pr-1">
                {LEVELS.map((item) => {
                  const unlocked = totalSpent >= item.minSpend;
                  const active = currentLevel === item.level;
                  return (
                    <div
                      key={item.level}
                      className={`border rounded-xl p-4 flex items-center justify-between ${
                        active
                          ? "border-black bg-gray-50"
                          : unlocked
                          ? "border-green-200 bg-green-50"
                          : "border-gray-200"
                      }`}
                    >
                      <div>
                        <p className="font-semibold">Level {item.level}</p>
                        <p className="text-xs text-gray-600 mt-1">
                          Unlock at {formatMoney(item.minSpend)} total shopping
                        </p>
                      </div>
                      <span
                        className={`text-xs px-3 py-1 rounded-full border ${
                          active
                            ? "bg-black text-white border-black"
                            : unlocked
                            ? "bg-green-100 text-green-700 border-green-200"
                            : "bg-gray-50 text-gray-600 border-gray-200"
                        }`}
                      >
                        {active ? "Current" : unlocked ? "Unlocked" : "Locked"}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default ClubLevelsPage;

