function checkedIncrement(enabled: boolean, value: number): number {
  //@ requires enabled
  //@ ensures \result === value + 1
  if (!enabled) throw new Error("unselected call");
  let result = value;
  result += 1;
  return result;
}

// Zero is present but falsy. Only || may call the fallback for that input.
export function useDefault(x: number | undefined): number {
  //@ ensures !x ==> \result === 1
  //@ ensures x === 3 ==> \result === 3
  return x || checkedIncrement(!x, 0);
}

export function useNullish(x: number | undefined): number {
  //@ ensures x === undefined ==> \result === 1
  //@ ensures x === 0 ==> \result === 0
  return x ?? checkedIncrement(x === undefined, 0);
}
