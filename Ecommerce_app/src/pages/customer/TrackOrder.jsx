import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  FiSearch,
  FiPackage,
  FiRefreshCw,
  FiTruck,
  FiCheckCircle,
  FiXCircle,
  FiUser,
  FiPhone,
  FiMapPin,
  FiHash,
  FiClock,
} from "react-icons/fi";
import {
  getOrderDetails,
  clearCurrentOrder,
} from "../../store/slices/orderSlice";

// ✅ Status Badge
const StatusBadge = ({ status }) => {
  const base = "px-4 py-1.5 text-sm font-bold rounded-full shadow-sm";
  const colors = {
    delivered: "bg-green-100 text-green-700",
    shipped: "bg-blue-100 text-blue-700",
    confirmed: "bg-yellow-100 text-yellow-700",
    processing: "bg-yellow-100 text-yellow-700",
    cancelled: "bg-red-100 text-red-700",
    pending: "bg-gray-100 text-gray-700",
  };
  return (
    <span className={`${base} ${colors[status] || colors.pending}`}>
      {status?.toUpperCase() || "PENDING"}
    </span>
  );
};

// ✅ Status Step (timeline)
const StatusStep = ({ icon, title, date, isCompleted, isLast }) => {
  return (
    <div className="flex items-start relative">
      <div className="flex flex-col items-center mr-4">
        <div
          className={`flex items-center justify-center w-10 h-10 rounded-full border-2 shadow-sm transition-all duration-300 ${
            isCompleted
              ? "border-green-500 text-green-600 bg-green-50"
              : "border-gray-300 text-gray-400 bg-white"
          }`}
        >
          {icon}
        </div>
        {!isLast && (
          <div
            className={`w-0.5 h-16 transition-colors duration-300 ${
              isCompleted ? "bg-green-500" : "bg-gray-300"
            }`}
          ></div>
        )}
      </div>
      <div className="pt-2">
        <h3
          className={`text-base capitalize font-semibold ${
            isCompleted ? "text-gray-900" : "text-gray-500"
          }`}
        >
          {title}
        </h3>
        {isCompleted && date && (
          <p className="text-sm text-gray-400 flex items-center mt-1">
            <FiClock className="mr-1" /> {new Date(date).toLocaleString()}
          </p>
        )}
      </div>
    </div>
  );
};

const TrackOrder = () => {
  const dispatch = useDispatch();
  const { orderDetails, loading, error } = useSelector((s) => s.orders);

  const [orderId, setOrderId] = useState("");
  const [formError, setFormError] = useState(null);

  useEffect(() => {
    return () => {
      dispatch(clearCurrentOrder());
    };
  }, [dispatch]);

  const handleTrackOrder = (e) => {
    e.preventDefault();
    setFormError(null);
    if (!orderId.trim()) return setFormError("Please enter a valid Order ID.");
    dispatch(getOrderDetails(orderId));
  };

  const statusSequence = ["confirmed", "pending", "shipped", "delivered"];
  const statusIcons = {
    confirmed: <FiCheckCircle size={20} />,
    pending: <FiRefreshCw size={20} />,
    shipped: <FiTruck size={20} />,
    delivered: <FiPackage size={20} />,
    cancelled: <FiXCircle size={20} />,
  };

  const buildStatusHistory = (order) => {
    const history = [];
    const index = statusSequence.indexOf(order.status);
    if (order.status === "cancelled") {
      return [
        { status: "confirmed", date: order.createdAt, completed: true },
        { status: "cancelled", date: order.updatedAt, completed: true },
      ];
    }
    statusSequence.forEach((s, i) => {
      const completed = index >= i;
      let date = null;
      if (completed)
        date =
          order[`${s}At`] ||
          (order.status === s ? order.updatedAt : order.createdAt);
      history.push({ status: s, date, completed });
    });
    return history;
  };

  const statusHistory = orderDetails ? buildStatusHistory(orderDetails) : [];

  return (
    <div className="bg-gradient-to-b from-blue-50 to-gray-100 min-h-screen py-10 px-4">
      <div className="max-w-5xl mx-auto bg-white/90 backdrop-blur-lg rounded-2xl shadow-xl border border-gray-100 p-8 transition-all">
        {/* Header */}
        <div className="mb-10 text-center">
          <h1 className="text-4xl font-extrabold text-gray-800 mb-3">
            Track Your Order
          </h1>
          <p className="text-gray-600 text-lg">
            Enter your Order ID to get real-time updates.
          </p>
        </div>

        {/* Search Form */}
        <form
          onSubmit={handleTrackOrder}
          className="flex flex-col sm:flex-row items-center gap-3 mb-8"
        >
          <input
            type="text"
            value={orderId}
            onChange={(e) => setOrderId(e.target.value)}
            placeholder="🔍 Enter your Order ID"
            className="w-full sm:flex-1 px-5 py-3 text-gray-800 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all placeholder-gray-400 shadow-sm"
          />
          <button
            type="submit"
            disabled={loading}
            className="flex items-center justify-center px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-all shadow-md hover:shadow-lg disabled:bg-blue-300"
          >
            <FiSearch className="mr-2" />
            {loading ? "Tracking..." : "Track Order"}
          </button>
        </form>

        {formError && (
          <div className="bg-red-100 text-red-700 text-center p-3 rounded-lg mb-4">
            {formError}
          </div>
        )}

        {loading && (
          <div className="flex justify-center p-10">
            <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        )}

        {!loading && !orderDetails && !error && (
          <div className="text-center p-10 text-gray-500">
            <FiPackage size={48} className="mx-auto mb-4 opacity-60" />
            <h3 className="text-xl font-semibold">Awaiting Your Order ID</h3>
            <p>Once entered, your tracking info will appear here.</p>
          </div>
        )}

        {(error || formError) && (
          <div className="text-center p-4 bg-red-100 text-red-700 rounded-lg">
            {formError || error}
          </div>
        )}

        {orderDetails && (
          <div className="animate-fadeIn space-y-8">
            {/* Order Info Header */}
            <div className="bg-white p-6 rounded-xl border shadow-sm flex flex-col sm:flex-row justify-between items-center gap-6">
              <div className="flex items-center gap-3">
                <FiHash size={22} className="text-blue-500" />
                <div>
                  <p className="text-gray-500 text-sm">Order Number</p>
                  <h2 className="text-2xl font-bold text-gray-800">
                    {orderDetails.orderNumber}
                  </h2>
                </div>
              </div>
              <div className="flex flex-col items-center sm:items-end">
                <p className="text-gray-500 text-sm mb-1">Current Status</p>
                <StatusBadge status={orderDetails.status} />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Status Timeline */}
              <div className="bg-gray-50 p-6 rounded-xl border">
                <h3 className="text-xl font-bold text-gray-800 mb-5">
                  Order Progress
                </h3>
                <div className="space-y-6">
                  {statusHistory.map((step, i) => (
                    <StatusStep
                      key={step.status}
                      icon={statusIcons[step.status]}
                      title={step.status}
                      date={step.date}
                      isCompleted={step.completed}
                      isLast={i === statusHistory.length - 1}
                    />
                  ))}
                </div>
              </div>

              {/* Order Details */}
              <div className="space-y-6">
                <div className="bg-gray-50 p-6 rounded-xl border">
                  <h3 className="text-xl font-bold text-gray-800 mb-4">
                    Order Items
                  </h3>
                  <ul className="divide-y divide-gray-200">
                    {orderDetails.items?.map((item) => (
                      <li
                        key={item._id || item.name}
                        className="flex justify-between py-2 text-gray-700"
                      >
                        <span>{item.name}</span>
                        <span className="font-semibold">x{item.quantity}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-gray-50 p-6 rounded-xl border">
                  <h3 className="text-xl font-bold text-gray-800 mb-4">
                    Shipping Information
                  </h3>
                  <div className="space-y-3 text-gray-700">
                    <p className="flex items-center">
                      <FiUser className="mr-3 text-gray-400" />{" "}
                      {orderDetails.user?.name}
                    </p>
                    <p className="flex items-start">
                      <FiMapPin className="mr-3 mt-1 text-gray-400" />{" "}
                      {`${orderDetails.shippingAddress?.address}, ${orderDetails.shippingAddress?.city}`}
                    </p>
                    <p className="flex items-center">
                      <FiPhone className="mr-3 text-gray-400" />{" "}
                      {orderDetails.shippingAddress?.phone}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TrackOrder;
