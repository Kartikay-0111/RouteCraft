"use client";

import React from "react";
import { motion, useMotionValue, useTransform } from "framer-motion";
import { cn } from "@/lib/utils";

export const DraggableCardContainer = ({
    children,
    className,
    style,
}: {
    children: React.ReactNode;
    className?: string;
    style?: React.CSSProperties;
}) => {
    return (
        <div className={cn("relative w-full h-full", className)} style={style}>
            {children}
        </div>
    );
};

export const DraggableCardBody = ({
    children,
    className,
    style,
}: {
    children: React.ReactNode;
    className?: string;
    style?: React.CSSProperties;
}) => {
    const x = useMotionValue(0);
    const y = useMotionValue(0);
    const rotateX = useTransform(y, [-100, 100], [15, -15]);
    const rotateY = useTransform(x, [-100, 100], [-15, 15]);

    return (
        <motion.div
            drag
            dragConstraints={{ left: -1000, right: 1000, top: -1000, bottom: 1000 }}
            dragElastic={0.1}
            whileDrag={{ scale: 1.1, zIndex: 100 }}
            style={{
                ...style,
                x,
                y,
                rotateX,
                rotateY,
                perspective: 1000
            }}
            className={cn(
                "absolute cursor-grab active:cursor-grabbing",
                className
            )}
        >
            {children}
        </motion.div>
    );
};
