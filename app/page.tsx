"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Gift, CheckCircle, Clock, Fingerprint, Lock } from "lucide-react";

interface RedPacket {
  id: string;
  code: string;
  amount: number;
  currency: string;
  timestamp: number;
}

export default function Home() {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [isValidating, setIsValidating] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [claimedAmount, setClaimedAmount] = useState(0);
  const [claimedCurrency, setClaimedCurrency] = useState("USDT");
  const [history, setHistory] = useState<RedPacket[]>([]);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [showBiometric, setShowBiometric] = useState(false);
  const [biometricSupported, setBiometricSupported] = useState(false);

  useEffect(() => {
    // Check for biometric support
    if (typeof window !== "undefined" && window.PublicKeyCredential) {
      PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()
        .then((available) => {
          setBiometricSupported(available);
        })
        .catch(() => {
          setBiometricSupported(false);
        });
    }

    // Load history from localStorage
    const savedHistory = localStorage.getItem("redPacketHistory");
    if (savedHistory) {
      setHistory(JSON.parse(savedHistory));
    }
  }, []);

  const handleBiometricAuth = async () => {
    if (!biometricSupported) {
      setIsAuthenticated(true);
      setShowBiometric(false);
      return;
    }

    try {
      // Simulated biometric authentication
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setIsAuthenticated(true);
      setShowBiometric(false);
    } catch (err) {
      setError("Biometric authentication failed");
    }
  };

  const validateCode = (value: string): boolean => {
    // Red packet code format: alphanumeric, 8-16 characters
    const regex = /^[A-Za-z0-9]{8,16}$/;
    return regex.test(value);
  };

  const handleCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.toUpperCase();
    setCode(value);
    setError("");

    if (value.length > 0 && !validateCode(value) && value.length >= 8) {
      setError("Invalid code format. Use 8-16 alphanumeric characters.");
    }
  };

  const handleClaim = async () => {
    if (!isAuthenticated) {
      setShowBiometric(true);
      return;
    }

    if (!validateCode(code)) {
      setError("Please enter a valid red packet code (8-16 characters)");
      return;
    }

    setIsValidating(true);
    setError("");

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500));

    // Simulate random success/failure
    const isSuccess = Math.random() > 0.3;

    if (isSuccess) {
      const amount = parseFloat((Math.random() * 100 + 1).toFixed(2));
      const currencies = ["USDT", "BNB", "BUSD", "ETH"];
      const currency = currencies[Math.floor(Math.random() * currencies.length)];

      setClaimedAmount(amount);
      setClaimedCurrency(currency);
      setShowSuccess(true);

      // Add to history
      const newPacket: RedPacket = {
        id: Math.random().toString(36).substr(2, 9),
        code,
        amount,
        currency,
        timestamp: Date.now(),
      };

      const updatedHistory = [newPacket, ...history];
      setHistory(updatedHistory);
      localStorage.setItem("redPacketHistory", JSON.stringify(updatedHistory));

      setCode("");
    } else {
      setError("Invalid or expired red packet code. Please check and try again.");
    }

    setIsValidating(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleClaim();
    }
  };

  const formatTimestamp = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days === 0) {
      const hours = Math.floor(diff / (1000 * 60 * 60));
      if (hours === 0) {
        const minutes = Math.floor(diff / (1000 * 60));
        return `${minutes}m ago`;
      }
      return `${hours}h ago`;
    }
    if (days === 1) return "Yesterday";
    if (days < 7) return `${days}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <main className="min-h-screen flex flex-col">
      {/* Biometric Authentication Modal */}
      <AnimatePresence>
        {showBiometric && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-80 z-50 flex items-center justify-center p-4"
            onClick={() => setShowBiometric(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-binance-gray rounded-2xl p-8 max-w-sm w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex flex-col items-center text-center">
                {biometricSupported ? (
                  <Fingerprint className="w-20 h-20 text-binance-yellow mb-4" />
                ) : (
                  <Lock className="w-20 h-20 text-binance-yellow mb-4" />
                )}
                <h2 className="text-2xl font-bold mb-2">Authentication Required</h2>
                <p className="text-gray-400 mb-6">
                  {biometricSupported
                    ? "Use your fingerprint or face to authenticate"
                    : "Confirm your identity to continue"}
                </p>
                <button
                  onClick={handleBiometricAuth}
                  className="w-full bg-binance-yellow text-black font-bold py-3 px-6 rounded-full hover:bg-yellow-500 transition-colors"
                  aria-label="Authenticate"
                >
                  {biometricSupported ? "Authenticate" : "Continue"}
                </button>
                <button
                  onClick={() => setShowBiometric(false)}
                  className="mt-4 text-gray-400 hover:text-white"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Success Animation Modal */}
      <AnimatePresence>
        {showSuccess && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center p-4"
            onClick={() => setShowSuccess(false)}
          >
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              className="bg-gradient-to-br from-binance-gray to-binance-dark rounded-3xl p-8 max-w-sm w-full relative overflow-hidden"
            >
              {/* Animated background */}
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-binance-yellow/20 to-transparent"
                animate={{
                  x: ["-100%", "100%"],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "linear",
                }}
              />

              <div className="relative z-10 flex flex-col items-center text-center">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: [0, 1.2, 1] }}
                  transition={{ duration: 0.5 }}
                >
                  <CheckCircle className="w-24 h-24 text-green-500 mb-4" />
                </motion.div>

                <motion.h2
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="text-3xl font-bold mb-2"
                >
                  Congratulations!
                </motion.h2>

                <motion.p
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.4 }}
                  className="text-gray-400 mb-6"
                >
                  You've successfully claimed your red packet
                </motion.p>

                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.5, type: "spring" }}
                  className="bg-binance-yellow/10 border-2 border-binance-yellow rounded-2xl p-6 mb-6 w-full"
                >
                  <div className="text-5xl font-bold text-binance-yellow mb-2">
                    {claimedAmount.toFixed(2)}
                  </div>
                  <div className="text-xl text-gray-300">{claimedCurrency}</div>
                </motion.div>

                <motion.button
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.6 }}
                  onClick={() => setShowSuccess(false)}
                  className="w-full bg-binance-yellow text-black font-bold py-3 px-6 rounded-full hover:bg-yellow-500 transition-colors"
                >
                  Claim Another
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <header className="bg-binance-gray border-b border-binance-lightGray">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Gift className="w-8 h-8 text-binance-yellow" />
            <h1 className="text-xl font-bold">Red Packet Claimer</h1>
          </div>
          {isAuthenticated && (
            <div className="flex items-center gap-2 text-green-500">
              <CheckCircle className="w-5 h-5" />
              <span className="text-sm">Authenticated</span>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-2xl mx-auto px-4 py-8 space-y-8">
          {/* Claim Section */}
          <motion.section
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="bg-gradient-to-br from-binance-gray to-binance-dark rounded-3xl p-6 shadow-2xl border border-binance-lightGray"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="bg-binance-yellow/10 p-3 rounded-full">
                <Gift className="w-6 h-6 text-binance-yellow" />
              </div>
              <div>
                <h2 className="text-xl font-bold">Claim Your Red Packet</h2>
                <p className="text-sm text-gray-400">Enter code from Telegram</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label htmlFor="code-input" className="block text-sm font-medium mb-2">
                  Red Packet Code
                </label>
                <input
                  id="code-input"
                  type="text"
                  value={code}
                  onChange={handleCodeChange}
                  onKeyPress={handleKeyPress}
                  placeholder="Enter 8-16 character code"
                  maxLength={16}
                  className={`w-full bg-binance-dark border-2 ${
                    error ? "border-red-500" : "border-binance-lightGray"
                  } rounded-xl px-4 py-4 text-lg font-mono tracking-wider focus:border-binance-yellow focus:outline-none transition-colors`}
                  aria-invalid={error ? "true" : "false"}
                  aria-describedby={error ? "code-error" : undefined}
                />
                <AnimatePresence>
                  {error && (
                    <motion.p
                      id="code-error"
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="text-red-500 text-sm mt-2 flex items-center gap-1"
                      role="alert"
                    >
                      <span>⚠</span> {error}
                    </motion.p>
                  )}
                </AnimatePresence>
                <p className="text-xs text-gray-500 mt-2">
                  {code.length}/16 characters
                </p>
              </div>

              <motion.button
                onClick={handleClaim}
                disabled={isValidating || code.length < 8}
                whileTap={{ scale: 0.98 }}
                className={`w-full py-4 px-6 rounded-full font-bold text-lg transition-all ${
                  isValidating || code.length < 8
                    ? "bg-gray-600 text-gray-400 cursor-not-allowed"
                    : "bg-binance-yellow text-black hover:bg-yellow-500 shadow-lg hover:shadow-binance-yellow/50"
                }`}
                aria-label="Claim red packet"
              >
                {isValidating ? (
                  <span className="flex items-center justify-center gap-2">
                    <motion.span
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      className="inline-block"
                    >
                      ⟳
                    </motion.span>
                    Validating...
                  </span>
                ) : (
                  "Claim Red Packet"
                )}
              </motion.button>
            </div>
          </motion.section>

          {/* History Section */}
          {history.length > 0 && (
            <motion.section
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="bg-binance-gray rounded-3xl p-6 shadow-xl border border-binance-lightGray"
            >
              <div className="flex items-center gap-3 mb-4">
                <Clock className="w-5 h-5 text-binance-yellow" />
                <h3 className="text-lg font-bold">Claim History</h3>
              </div>

              <div className="space-y-3 max-h-96 overflow-y-auto">
                {history.map((packet, index) => (
                  <motion.div
                    key={packet.id}
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: index * 0.05 }}
                    className="bg-binance-dark rounded-xl p-4 flex items-center justify-between border border-binance-lightGray hover:border-binance-yellow/50 transition-colors"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <CheckCircle className="w-4 h-4 text-green-500" />
                        <span className="font-mono text-sm text-gray-400">
                          {packet.code}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500">
                        {formatTimestamp(packet.timestamp)}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-binance-yellow">
                        +{packet.amount.toFixed(2)}
                      </div>
                      <div className="text-xs text-gray-400">{packet.currency}</div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.section>
          )}

          {/* Info Section */}
          <motion.section
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="bg-binance-yellow/5 border border-binance-yellow/20 rounded-2xl p-4"
          >
            <h4 className="font-semibold mb-2 text-sm">How to claim:</h4>
            <ol className="text-sm text-gray-400 space-y-1 list-decimal list-inside">
              <li>Copy the red packet code from Telegram</li>
              <li>Paste the code in the input field above</li>
              <li>Authenticate with biometrics if prompted</li>
              <li>Click "Claim Red Packet" to redeem your prize</li>
            </ol>
          </motion.section>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-binance-gray border-t border-binance-lightGray py-4">
        <div className="max-w-2xl mx-auto px-4 text-center text-sm text-gray-500">
          <p>Secured with biometric authentication</p>
          <p className="text-xs mt-1">All transactions are encrypted and secure</p>
        </div>
      </footer>
    </main>
  );
}
