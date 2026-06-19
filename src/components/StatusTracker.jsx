import { IoMdStopwatch } from "react-icons/io";
import { IoMdTime } from "react-icons/io";
import { IoMdCube } from "react-icons/io";
import { IoMdCheckmarkCircle } from "react-icons/io";
import { motion } from "framer-motion";

const StatusTracker = ({ booking }) => {
  const currentStatus = booking?.status || "PENDING";

  const officeName = booking?.offices?.name || "Office not specified";

  const getStep = () => {
    switch (currentStatus) {
      case "PENDING":
        return 1;
      case "FOR DELIVERY":
        return 2;
      case "READY FOR CLAIMING":
        return 3;
      default:
        return 1;
    }
  };

  const step = getStep();

  //Date calculated for pickup
  const getEstimatedDate = (createdAt) => {
    if (!createdAt) return "";

    const date = new Date(createdAt);

    // add 7 days
    date.setDate(date.getDate() + 7);

    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  // Timeline animation
  const timelineIconVariants = {
    hidden: { opacity: 0, scale: 0 },
    show: {
      opacity: 1,
      scale: 1,
      transition: { duration: 0.5, ease: "easeOut" },
    },
  };

  const progressLineVariants = {
    hidden: { width: 0 },
    pending: { width: "0%" },
    delivery: { width: "50%" },
    claiming: { width: "100%" },
  };

  const activePulse = {
    idle: { scale: 1 },
    active: {
      scale: [1, 1.1, 1],
      transition: {
        duration: 1.4,
        repeat: Infinity,
        ease: "easeInOut",
      },
    },
  };

  const formVariant = {
    hidden: { opacity: 0, y: 30, scale: 0.98 },
    show: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        duration: 0.6,
        ease: [0.22, 1, 0.36, 1],
      },
    },
  };

  return (
    <motion.div
      className="w-full max-w-xl bg-white border-3 border-[#0044b8] p-8 shadow-lg mb-9 md:mb-5"
      variants={formVariant}
      initial="hidden"
      animate="show"
    >
      <h2 className="text-center text-xl font-semibold text-[#0044b8] mb-6">
        TRACK PLATE STATUS
      </h2>

      <div className="text-sm text-gray-700 mb-3">
        <span className="font-semibold mb-1">REF NO.</span>
        <span className="text-[#0044b8] font-bold ml-3">
          {booking?.reference_number}
        </span>
      </div>

      {/* Reference Information */}
      <div className="bg-gray-100 p-4 mb-6 space-y-4">
        {/* ================= FIRST ROW ================= */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-sm text-gray-700">
            <span className="font-semibold block">MV FILE NO:</span>
            <span className="block">{booking?.mv_file_number}</span>
          </div>

          <div className="text-sm text-gray-700">
            <span className="font-semibold block">PLATE NO:</span>
            <span className="block">{booking?.plate_number}</span>
          </div>

          <div className="text-sm text-gray-700">
            <span className="font-semibold block mb-1">STATUS:</span>

            <span
              className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold border
      ${
        booking?.status === "Pending"
          ? "bg-orange-100 text-orange-700"
          : booking?.status === "For Delivery"
            ? "bg-blue-100 text-blue-700"
            : booking?.status === "Ready for Claiming"
              ? "bg-green-100 text-green-700"
              : booking?.status === "Claimed"
                ? "bg-gray-200 text-gray-700"
                : "bg-gray-100 text-gray-600"
      }
    `}
            >
              {booking?.status?.toUpperCase()}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          {/* Left: Icon + text */}
          <div className="flex items-center gap-2 text-sm text-gray-700">
            <IoMdStopwatch className="text-black text-lg" />
            <span>Est. Delivery: 1 business week</span>
          </div>

          <div className="text-sm md:text-right text-[#0044b8]">
            On or before {getEstimatedDate(booking?.created_at)}
          </div>
        </div>
      </div>

      {/* TIMELINE */}
      <div className="relative mt-10">
        {/* Background Line */}
        <div className="absolute top-5 left-0 right-0 h-1 bg-gray-300" />

        {/* Animated Progress Line */}
        <motion.div
          className="absolute top-5 left-0 h-1 bg-[#0044b8]"
          variants={progressLineVariants}
          initial="hidden"
          animate={
            step === 1 ? "pending" : step === 2 ? "delivery" : "claiming"
          }
          transition={{ duration: 0.8, ease: "easeInOut" }}
        />

        <div className="flex justify-between relative z-10 gap-4">
          {/* ================= PENDING ================= */}
          <div className="flex flex-col items-center text-center flex-1">
            <motion.div
              variants={timelineIconVariants}
              initial="hidden"
              animate="show"
              className={`w-12 h-12 rounded-full flex items-center justify-center border-2 relative
          ${
            step >= 1
              ? "bg-[#0044b8] border-[#0044b8] text-white"
              : "bg-gray-200 border-gray-300 text-gray-400"
          }`}
            >
              <IoMdTime size={22} />

              {/* Pulse ONLY when active */}
              {step === 1 && (
                <span className="absolute inset-0 rounded-full bg-[#0044b8] animate-ping opacity-40" />
              )}
            </motion.div>

            <p
              className={`mt-3 text-sm font-semibold ${step >= 1 ? "text-[#0044b8]" : "text-gray-400"}`}
            >
              PENDING
            </p>

            {step >= 1 && (
              <>
                <p className="text-[11px] text-gray-500 mt-1">
                  {booking?.created_at &&
                    new Date(booking.created_at).toLocaleString("en-PH", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                      hour: "numeric",
                      minute: "2-digit",
                    })}
                </p>

                <p className="text-xs text-gray-700 mt-2 leading-relaxed">
                  Your booking has been received and is awaiting approval.
                </p>
              </>
            )}
          </div>

          {/* ================= FOR DELIVERY ================= */}
          <div className="flex flex-col items-center text-center flex-1">
            <motion.div
              variants={timelineIconVariants}
              initial="hidden"
              animate="show"
              className={`w-12 h-12 rounded-full flex items-center justify-center border-2 relative
          ${
            step >= 2
              ? "bg-[#0044b8] border-[#0044b8] text-white"
              : "bg-gray-200 border-gray-300 text-gray-400"
          }`}
            >
              <IoMdCube size={22} />

              {/* 🔵 Pulse ONLY when active */}
              {step === 2 && (
                <span className="absolute inset-0 rounded-full bg-[#0044b8] animate-ping opacity-40" />
              )}
            </motion.div>

            <p
              className={`mt-3 text-sm font-semibold ${step >= 2 ? "text-[#0044b8]" : "text-gray-400"}`}
            >
              FOR DELIVERY
            </p>

            {step >= 2 && (
              <>
                <p className="text-[11px] text-gray-500 mt-1">
                  {booking?.delivery_updated_at
                    ? new Date(booking.delivery_updated_at).toLocaleString(
                        "en-PH",
                        {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                          hour: "numeric",
                          minute: "2-digit",
                        },
                      )
                    : "Date unavailable"}
                </p>

                <p className="text-xs text-gray-700 mt-2 leading-relaxed">
                  Your plate has been released from the LTO XI Regional Office –
                  Property Section and is now in transit for delivery.
                </p>
              </>
            )}
          </div>

          {/* ================= FOR CLAIMING ================= */}
          <div className="flex flex-col items-center text-center flex-1">
            <motion.div
              variants={timelineIconVariants}
              initial="hidden"
              animate="show"
              className={`w-12 h-12 rounded-full flex items-center justify-center border-2 relative
          ${
            step >= 3
              ? "bg-[#0044b8] border-[#0044b8] text-white"
              : "bg-gray-200 border-gray-300 text-gray-400"
          }`}
            >
              <IoMdCheckmarkCircle size={22} />

              {/* Pulse ONLY when active */}
              {step === 3 && (
                <span className="absolute inset-0 rounded-full bg-[#0044b8] animate-ping opacity-40" />
              )}
            </motion.div>

            <p
              className={`mt-3 text-sm font-semibold ${step >= 3 ? "text-[#0044b8]" : "text-gray-400"}`}
            >
              FOR CLAIMING
            </p>

            {step >= 3 && (
              <>
                <p className="text-[11px] text-gray-500 mt-1">
                  {booking?.claiming_updated_at
                    ? new Date(booking.claiming_updated_at).toLocaleString(
                        "en-PH",
                        {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                          hour: "numeric",
                          minute: "2-digit",
                        },
                      )
                    : "Date unavailable"}
                </p>

                <p className="text-xs text-gray-700 mt-2 leading-relaxed">
                  Your plate is now available for claiming at your selected LTO
                  District Office. Please present a valid ID during claiming.
                </p>
              </>
            )}
          </div>
        </div>
      </div>

      {/* OFFICE  */}
      <div className="mt-8 bg-blue-50 border border-blue-200 p-4">
        <p className="text-center text-[#0044b8] font-semibold">
          PICKUP OFFICE LOCATION
        </p>

        <p className="text-center text-sm text-gray-700 mt-2 font-medium">
          {officeName || "Office not specified"}
        </p>

        <p className="text-center text-xs text-gray-600 mt-2">
          {currentStatus === "PENDING" &&
            "Your booking has been received and is awaiting processing."}

          {currentStatus === "FOR DELIVERY" &&
            "Your plate is currently being delivered to your selected office."}

          {currentStatus === "READY FOR CLAIMING" &&
            "Your plate is now available for claiming at your selected office."}
        </p>
      </div>

      <div className="border-2 border-orange-400 bg-orange-50 p-5 mb-6 mt-6">
        <div className="flex items-center justify-center gap-2 mb-3">
          <p className="font-semibold text-orange-700 uppercase tracking-wide text-sm text-center">
            Important Notice
          </p>
        </div>

        <p className="text-sm text-orange-900 font-medium mb-3 leading-relaxed">
          Upon claiming, plate release will not be processed without complete
          and valid documents.
        </p>

        <ul className="text-sm text-orange-800 space-y-2 list-disc pl-5">
          <li>Bring original and photocopy of OR/CR</li>
          <li>Present a valid government-issued ID (original and photocopy)</li>
          <li>Ensure all documents are readable and up to date</li>
        </ul>
      </div>
    </motion.div>
  );
};

export default StatusTracker;
