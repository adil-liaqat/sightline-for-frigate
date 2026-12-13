/**
 * Public method-group barrel for browserMethods.
 *
 * Keeping this entry point stable avoids coupling callers to the internal
 * feature layout while allowing each concern to live in a focused module.
 */
import { mergeMethodGroups } from '../utils/apply-method-groups.js';
import { mediaPickerMethods } from './media/picker.js';
import { mediaNavigationMethods } from './media/navigation.js';
import { mediaGalleryMethods } from './media/gallery.js';
import { mediaFilterMethods } from './media/filters.js';
import { togetherMethods } from './media/together.js';
import { mediaPreviewMethods } from './media/preview.js';

export const browserMethods = mergeMethodGroups(
  mediaPickerMethods,
  mediaNavigationMethods,
  mediaGalleryMethods,
  mediaFilterMethods,
  togetherMethods,
  mediaPreviewMethods,
);
