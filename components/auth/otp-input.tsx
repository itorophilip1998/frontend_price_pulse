'use client';

import { useState, useRef, useEffect } from 'react';

interface OTPInputProps {
  length?: number;
  onComplete: (otp: string) => void;
  disabled?: boolean;
  autoFocus?: boolean;
}

export function OTPInput({ length = 6, onComplete, disabled = false, autoFocus = true }: OTPInputProps) {
  const [otp, setOtp] = useState<string[]>(Array(length).fill(''));
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (autoFocus && inputRefs.current[0]) {
      inputRefs.current[0]?.focus();
    }
  }, [autoFocus]);

  const handleChange = (text: string, index: number) => {
    // Only allow numbers
    const numericText = text.replace(/[^0-9]/g, '');

    if (numericText.length > 1) {
      // Handle paste - extract only numbers and take first 'length' digits
      const pastedText = numericText.slice(0, length);
      const newOtp = Array(length).fill('');

      // Fill OTP array with pasted digits
      pastedText.split('').forEach((char, i) => {
        if (i < length) {
          newOtp[i] = char;
        }
      });

      setOtp(newOtp);

      // Focus on the last filled input or the last input
      const lastFilledIndex = Math.min(pastedText.length - 1, length - 1);
      setTimeout(() => {
        inputRefs.current[lastFilledIndex]?.focus();
      }, 50);

      // Check if complete and auto-submit
      if (pastedText.length === length && pastedText.split('').every((char) => char !== '')) {
        setTimeout(() => {
          onComplete(pastedText);
        }, 100);
      }
      return;
    }

    const newOtp = [...otp];
    newOtp[index] = numericText;
    setOtp(newOtp);

    // Auto-focus next input
    if (numericText && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }

    // Check if complete
    if (newOtp.every((digit) => digit !== '')) {
      onComplete(newOtp.join(''));
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedText = e.clipboardData.getData('text').replace(/[^0-9]/g, '').slice(0, length);
    
    if (pastedText.length > 0) {
      const newOtp = Array(length).fill('');
      pastedText.split('').forEach((char, i) => {
        if (i < length) {
          newOtp[i] = char;
        }
      });
      setOtp(newOtp);

      // Focus on the last filled input
      const lastFilledIndex = Math.min(pastedText.length - 1, length - 1);
      setTimeout(() => {
        inputRefs.current[lastFilledIndex]?.focus();
      }, 50);

      // Auto-submit if complete
      if (pastedText.length === length) {
        setTimeout(() => {
          onComplete(pastedText);
        }, 100);
      }
    }
  };

  return (
    <div className="flex justify-center gap-2 mb-6">
      {otp.map((digit, index) => (
        <input
          key={index}
          ref={(ref) => {
            inputRefs.current[index] = ref;
          }}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={1}
          value={digit}
          onChange={(e) => handleChange(e.target.value, index)}
          onKeyDown={(e) => handleKeyDown(e, index)}
          onPaste={handlePaste}
          disabled={disabled}
          autoFocus={autoFocus && index === 0}
          className="w-14 h-16 text-center text-2xl font-bold border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200 disabled:opacity-50 disabled:bg-gray-50"
        />
      ))}
    </div>
  );
}

