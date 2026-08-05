export type QueryLoadingPhase =
  | 'idle'
  | 'initial'
  | 'fetching'
  | 'pagination'
  | 'refreshing'
  | 'error';

export const resolveQueryLoadingState = (input: {
  isPending: boolean;
  isFetching: boolean;
  isFetchingNextPage?: boolean;
  isError: boolean;
  hasData: boolean;
  isRefetching?: boolean;
}): QueryLoadingPhase => {
  if (input.isError && !input.hasData) return 'error';
  if (input.isPending && !input.hasData) return 'initial';
  if (input.isFetchingNextPage) return 'pagination';
  if (input.isRefetching && input.hasData) return 'refreshing';
  if (input.isFetching && input.hasData) return 'fetching';
  return 'idle';
};
