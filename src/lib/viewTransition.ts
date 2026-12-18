/**
 * view-transition-name shared by an apartment's photograph in a list (the
 * home board, the /apartments cards) and the first photograph of its detail
 * page. The list side sets it only while navigating to that apartment
 * (useViewTransitionState), so a page never holds the name twice and the
 * browser can fly the picture from one place to the other.
 */
export const APARTMENT_PHOTO_TRANSITION = "apartment-photo";
