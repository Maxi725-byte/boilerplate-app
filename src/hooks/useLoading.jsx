import { useState } from "react";

export const useLoading = () => {
  const [state, setState] = useState(false);
  const loading = () => setState((prevState) => !prevState);
  return [state, loading];
};
