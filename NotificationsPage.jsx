import React from "react";
import NavBar from "../layout/NavBar";
import Footer from "../layout/Footer";

const notifications = [
  {
    id: 1,
    title: "Price Drop Alert",
    description: "A few items from your wishlist now have a lower price.",
    tag: "Price Drop",
  },
  {
    id: 2,
    title: "Mega Sale Live",
    description: "Exclusive sale is now active on selected fashion collections.",
    tag: "Sale",
  },
  {
    id: 3,
    title: "Shipping Update",
    description: "Your recent order is in transit and will arrive soon.",
    tag: "Shipping",
  },
  {
    id: 4,
    title: "Delivered Successfully",
    description: "One of your previous orders has been marked as delivered.",
    tag: "Order",
  },
];

const NotificationsPage = () => {
  return (
    <>
      <NavBar />
      <div className="max-w-5xl mx-auto px-4 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Notifications</h1>
          <p className="text-gray-600 mt-2">
            Stay updated about price drops, ongoing sales, and shipping details.
          </p>
        </div>

        <div className="space-y-4">
          {notifications.map((item) => (
            <div
              key={item.id}
              className="bg-white border border-gray-100 shadow-sm rounded-2xl p-5"
            >
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="font-semibold text-gray-900">{item.title}</p>
                  <p className="text-sm text-gray-600 mt-1">{item.description}</p>
                </div>
                <span className="text-xs px-3 py-1 rounded-full border bg-gray-50 text-gray-700">
                  {item.tag}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
      <Footer />
    </>
  );
};

export default NotificationsPage;

