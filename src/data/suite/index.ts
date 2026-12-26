import type { ProductTrackId, TrackCatalog } from '../../shared/suiteTypes';
import { SYSTEMS_TRACK } from './systemsData';
import { FRONTEND_TRACK } from './frontendData';
import { ML_TRACK } from './mlData';
import { INFRA_TRACK } from './infraData';
import { BLOCKCHAIN_TRACK } from './blockchainData';
import { IOS_TRACK } from './iosData';
import { BEHAVIORAL_TOPICS } from './behavioralData';

export const SPECIALIZED_TRACKS: TrackCatalog[] = [
  SYSTEMS_TRACK,
  FRONTEND_TRACK,
  ML_TRACK,
  INFRA_TRACK,
  BLOCKCHAIN_TRACK,
  IOS_TRACK,
];

export const TRACK_BY_ID: Record<Exclude<ProductTrackId, 'algorithms'>, TrackCatalog> = {
  systems: SYSTEMS_TRACK,
  frontend: FRONTEND_TRACK,
  ml: ML_TRACK,
  infra: INFRA_TRACK,
  blockchain: BLOCKCHAIN_TRACK,
  ios: IOS_TRACK,
};

export {
  SYSTEMS_TRACK,
  FRONTEND_TRACK,
  ML_TRACK,
  INFRA_TRACK,
  BLOCKCHAIN_TRACK,
  IOS_TRACK,
  BEHAVIORAL_TOPICS,
};
