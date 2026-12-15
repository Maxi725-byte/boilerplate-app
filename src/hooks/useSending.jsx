import { useState } from "react";

export const useSending = () => {
  const [state, setState] = useState(false);
  const sending = () => setState((prevState) => !prevState);
  return [state, sending];
};
