"use client";
import { useEffect, useState } from 'react';

const TimeCard = () => {
    const [date, setDate] = useState(null);

    useEffect(() => {
        const interval = setInterval(() => {
            setDate(new Date());
        }, 1000);

        return () => clearInterval(interval); // ✅ cleanup
    }, []);

    if (!date) return null; // ✅ prevents hydration mismatch

    const day = date.getDate();
    const month = date.toLocaleString('en-US', { month: 'short' });
    const year = date.getFullYear();
    const dayOfWeek = date.toLocaleString('en-US', { weekday: 'long' });
    const hours = date.getHours();
    const hours12 = hours % 12 || 12;
    const minutes = date.getMinutes();
    const seconds = date.getSeconds();
    const ampm = hours >= 12 ? 'PM' : 'AM';

    return (
        <div className="p-6 w-full border border-gray-200 rounded-xl">
            <p className="text-3xl font-bold">
                {hours12 < 10 ? `0${hours12}` : hours12}:
                {minutes < 10 ? `0${minutes}` : minutes}:
                <span className="text-green-500">
                    {seconds < 10 ? `0${seconds}` : seconds}
                </span>{" "}
                <span className="text-sm text-gray-400">{ampm}</span>
            </p>

            <p className="text-lg">
                <span className="font-bold text-xl">{day}</span> {month} {year}{" "}
                <span>{dayOfWeek}</span>
            </p>
        </div>
    );
};

export default TimeCard;