// This enum lives in its own module so that the arena helpers can use it
// without importing the whole problem details component.
export enum PopupDisplayed {
  None,
  RunSubmit,
  RunDetails,
  Promotion,
  Demotion,
  Reviewer,
}
