import { FILE_TYPES } from '../../../../store/dashboardState.js';
import applications from './applications.js';
import bannerIds from './bannerIds.js';
import decisions from './decisions.js';
import deposits from './deposits.js';

/** Config per file type (see fileTypeConfig.js for the shape). */
export const CONFIGS = Object.freeze({ applications, bannerIds, decisions, deposits });

/** Tab order. */
export const TYPE_ORDER = FILE_TYPES;
