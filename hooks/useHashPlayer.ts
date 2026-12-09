"use client";

import { useCallback, useMemo, useState } from "react";
import { buildHashFrames, hashInputOrDefault, randomHashInput, type HashKey } from "@/lib/hashing";
import { hashQuestion, pickQuestions } from "@/lib/predict";
import { useFramePlayer } from "@/hooks/useFramePlayer";

type Options = {
  op: HashKey;
  initialValues?: string | null;
  initialArgs?: number[];
};

export function useHashPlayer({ op, initialValues, initialArgs }: Options) {
  const [input, setInput] = useState(() => hashInputOrDefault(op, initialValues, initialArgs));
  const frames = useMemo(() => buildHashFrames(op, input.values, input.args), [op, input]);
  const questions = useMemo(() => pickQuestions(frames, hashQuestion(op)), [frames, op]);
  const player = useFramePlayer(frames, questions);
  const { reset } = player;

  const apply = useCallback(
    (values: number[], args: number[]) => {
      reset();
      setInput({ values, args });
    },
    [reset],
  );

  const randomize = useCallback(() => {
    const next = randomHashInput(op);
    apply(next.values, next.args);
  }, [op, apply]);

  return { ...player, values: input.values, args: input.args, apply, randomize };
}
