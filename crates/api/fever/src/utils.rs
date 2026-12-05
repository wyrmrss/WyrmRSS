use std::fmt::Display;

/// Fever sends ID lists as one comma-separated string.
pub(crate) fn join_ids<T: Display>(ids: &[T]) -> String {
    ids.iter().map(T::to_string).collect::<Vec<_>>().join(",")
}
