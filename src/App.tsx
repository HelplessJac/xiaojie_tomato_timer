import React, { useState, useEffect, useCallback } from 'react';

const PomodoroTimer: React.FC = () => {
  const WORK_TIME = 30 * 60; // 25 minutes in seconds
  const BREAK_TIME = 5 * 60; // 5 minutes in seconds

  const [timeLeft, setTimeLeft] = useState<number>(WORK_TIME);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [isWorkSession, setIsWorkSession] = useState<boolean>(true);

  // Format time as MM:SS
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };



  // Show notification when timer ends
  const showNotification = useCallback(() => {
    console.log('Trying to show notification...');
    if ('Notification' in window) {
      console.log('Notification permission status:', Notification.permission);
      if (Notification.permission === 'granted') {
        try {
          new Notification('番茄钟', {
            body: '时间到了，该休息了！',
            icon: '/vite.svg'
          });
          console.log('Notification sent successfully');
        } catch (error) {
          console.error('Error sending notification:', error);
        }
      } else {
        console.warn('Notification permission not granted');
      }
    } else {
      console.error('Browser does not support notifications');
    }
  }, []);

  // Handle timer countdown
  useEffect(() => {
    let interval: number | undefined = undefined;

    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(time => time - 1);
      }, 1000);
    } else if (timeLeft === 0 && isRunning) { // Only stop if it was running
      setIsRunning(false);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning, timeLeft]);

  // Handle actions after timer ends
  useEffect(() => {
    if (!isRunning && timeLeft === 0) {
      showNotification();
      // Switch between work and break
      if (isWorkSession) {
        setTimeLeft(BREAK_TIME);
        setIsWorkSession(false);
      } else {
        setTimeLeft(WORK_TIME);
        setIsWorkSession(true);
      }
    }
  }, [isRunning, timeLeft, isWorkSession, showNotification]);

  const handleStart = (): void => {
    if ('Notification' in window) {
      if (Notification.permission === 'default') {
        Notification.requestPermission().then(permission => {
          console.log('Notification permission:', permission);
        });
      }
    }
    setIsRunning(true);
  };

  const handlePause = (): void => {
    setIsRunning(false);
  };

  const handleReset = (): void => {
    setIsRunning(false);
    setTimeLeft(isWorkSession ? WORK_TIME : BREAK_TIME);
  };

  const handleToggleSession = (): void => {
    setIsRunning(false);
    const newSession = !isWorkSession;
    setIsWorkSession(newSession);
    setTimeLeft(newSession ? WORK_TIME : BREAK_TIME);
  };

  const handleTestNotification = (): void => {
    if (!('Notification' in window)) {
      alert('您的浏览器不支持通知功能');
      return;
    }

    if (Notification.permission === 'granted') {
      new Notification('番茄钟测试', {
        body: '这是一条测试通知！',
        icon: '/vite.svg'
      });
    } else if (Notification.permission !== 'denied') {
      Notification.requestPermission().then(permission => {
        if (permission === 'granted') {
          new Notification('番茄钟测试', {
            body: '这是一条测试通知！',
            icon: '/vite.svg'
          });
        }
      });
    } else {
      alert('通知权限已被拒绝，请在浏览器设置中开启');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-red-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full">
        <h1 className="text-3xl font-bold text-center mb-8 text-red-800 flex items-center justify-center">
          <svg className="w-8 h-8 mr-2" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 14c0 .55-.45 1-1 1s-1-.45-1-1v-4c0-.55.45-1 1-1s1 .45 1 1v4zm-1-9c-.55 0-1 .45-1 1s.45 1 1 1 1-.45 1-1-.45-1-1-1z"/>
          </svg>
          番茄钟
        </h1>
        
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-48 h-48 rounded-full bg-gradient-to-r from-red-500 to-red-600 mb-4">
            <span className="text-4xl font-mono font-bold text-white">
              {formatTime(timeLeft)}
            </span>
          </div>
          
          <div className="flex items-center justify-center space-x-2 mb-4">
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${
              isWorkSession 
                ? 'bg-red-100 text-red-800' 
                : 'bg-green-100 text-green-800'
            }`}>
              {isWorkSession ? '工作时间' : '休息时间'}
            </span>
          </div>
        </div>

        <div className="flex justify-center space-x-3 mb-6">
          {!isRunning ? (
            <button
              onClick={handleStart}
              className="px-6 py-3 bg-red-500 hover:bg-red-600 text-white font-medium rounded-lg transition-colors duration-200 flex items-center space-x-2"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
              </svg>
              <span>开始</span>
            </button>
          ) : (
            <button
              onClick={handlePause}
              className="px-6 py-3 bg-yellow-500 hover:bg-yellow-600 text-white font-medium rounded-lg transition-colors duration-200 flex items-center space-x-2"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <span>暂停</span>
            </button>
          )}
          
          <button
            onClick={handleReset}
            className="px-6 py-3 bg-gray-500 hover:bg-gray-600 text-white font-medium rounded-lg transition-colors duration-200 flex items-center space-x-2"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
            </svg>
            <span>重置</span>
          </button>
        </div>

        <div className="flex justify-center">
          <button
            onClick={handleToggleSession}
            className="text-sm text-gray-600 hover:text-gray-800 transition-colors duration-200"
          >
            切换到{isWorkSession ? '休息' : '工作'}模式
          </button>
        </div>

        <div className="mt-4 flex justify-center">
          <button
            onClick={handleTestNotification}
            className="text-xs text-blue-500 hover:text-blue-700 underline"
          >
            测试通知功能
          </button>
        </div>
      </div>
    </div>
  );
};

export default PomodoroTimer;
