import {Composition,registerRoot} from 'remotion';
import {ResearchBoardPreview} from './ResearchBoardPreview';
import {PREVIEW_SECONDS} from './motion';

// Explicit standalone entry; never imported by the main studio.
registerRoot(()=><Composition id="NEPResearchBoardPreview" component={ResearchBoardPreview} width={1080} height={1920} fps={30} durationInFrames={PREVIEW_SECONDS*30}/>);
