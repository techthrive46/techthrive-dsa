"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { QuestionMap } from "@/lib/predict";
import { DEFAULT_SPEED, snapSpeed, speedToDelay } from "@/lib/speed";

/**
 * Playback state shared by every visualizer: play, pause, step, scrub, speed and predict mode.
 * In predict mode, playback waits at each frame in `questions` until it's answered or skipped.
 */
export function useFramePlayer<T>(frames: T[], questions: QuestionMap) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setRawSpeed] = useState(DEFAULT_SPEED);
  const setSpeed = useCallback((s: number) => setRawSpeed(snapSpeed(s)), []);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const currentFrame = frames[currentIndex] ?? frames[0];
  const isAtEnd = currentIndex >= frames.length - 1;

  const [predicting, setPredicting] = useState(false);
  /** Frame index → the option chosen, or null when skipped. */
  const [answers, setAnswers] = useState<Record<number, string | null>>({});
  const question =
    predicting && !(currentIndex in answers) ? (questions.get(currentIndex) ?? null) : null;
  const isWaiting = question !== null;

  const clearPlayback = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const pause = useCallback(() => {
    clearPlayback();
    setIsPlaying(false);
  }, [clearPlayback]);

  const stepForward = useCallback(() => {
    if (isWaiting) return;
    pause();
    setCurrentIndex((prev) => Math.min(prev + 1, Math.max(0, frames.length - 1)));
  }, [isWaiting, pause, frames.length]);

  const stepBackward = useCallback(() => {
    pause();
    setCurrentIndex((prev) => Math.max(0, prev - 1));
  }, [pause]);

  const play = useCallback(() => {
    if (frames.length <= 1) return;

    if (isAtEnd) {
      setCurrentIndex(0);
      setAnswers({});
    }
    setIsPlaying(true);
  }, [frames.length, isAtEnd]);

  /** Jumps straight to a frame (clamped) and pauses there. */
  const goTo = useCallback(
    (index: number) => {
      pause();
      setCurrentIndex(Math.min(Math.max(0, Math.round(index)), Math.max(0, frames.length - 1)));
    },
    [pause, frames.length],
  );

  const reset = useCallback(() => {
    pause();
    setCurrentIndex(0);
    setAnswers({});
  }, [pause]);

  /** Records an answer (null skips) and moves on to the frame that shows what really happened. */
  const answer = (choice: string | null) => {
    if (!question) return;
    setAnswers((prev) => ({ ...prev, [currentIndex]: choice }));
    // Keep playing through a right answer; stop on a wrong one so there's time to see why.
    if (choice !== null && choice !== question.answer) pause();
    setCurrentIndex(Math.min(currentIndex + 1, frames.length - 1));
  };

  const previousChoice = answers[currentIndex - 1];
  const previousQuestion = questions.get(currentIndex - 1);
  const graded = Object.entries(answers).filter(([, choice]) => choice !== null);

  const quiz = {
    enabled: predicting,
    toggle: () => {
      setPredicting(!predicting);
      setAnswers({});
    },
    /** The question waiting for an answer on this frame. */
    question,
    answer,
    /** How the question on the previous frame went. */
    feedback:
      predicting && previousChoice && previousQuestion
        ? {
            correct: previousChoice === previousQuestion.answer,
            explain: previousQuestion.explain,
          }
        : null,
    right: graded.filter(([i, choice]) => choice === questions.get(Number(i))?.answer).length,
    answered: graded.length,
  };

  useEffect(() => {
    if (!isPlaying || isWaiting) {
      clearPlayback();
      return;
    }

    clearPlayback();
    intervalRef.current = setInterval(() => {
      setCurrentIndex((prev) => {
        if (prev >= frames.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, speedToDelay(speed));

    return clearPlayback;
  }, [isPlaying, isWaiting, speed, frames.length, clearPlayback]);

  return {
    frames,
    currentFrame,
    currentIndex,
    totalFrames: frames.length,
    isPlaying,
    isAtEnd,
    speed,
    play,
    pause,
    stepForward,
    stepBackward,
    goTo,
    reset,
    setSpeed,
    quiz,
  };
}
