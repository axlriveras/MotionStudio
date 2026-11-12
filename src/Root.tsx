import type {FC} from 'react';
import {Composition, Folder, Still} from 'remotion';
import {BrandIntro} from './videos/BrandIntro';
import {MediaVideo} from './videos/MediaVideo';
import {SocialPromo} from './videos/SocialPromo';
import {SquareCover} from './videos/SquareCover';
import {CafeCasaJimenez} from './videos/CafeCasaJimenez';
import {TigreDeAlica} from './videos/TigreDeAlica';
import {TigreDeAlicaEditorial} from './videos/TigreDeAlicaEditorial';
import {TigreDeAlicaCaricatura} from './videos/TigreDeAlicaCaricatura';

export const RemotionRoot: FC = () => {
  return (
    <>
      <Folder name="Introducciones">
        <Composition
          id="IntroHorizontal"
          component={BrandIntro}
          durationInFrames={180}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={{
            kicker: 'Motion Design',
            title: 'Ideas en movimiento',
            subtitle: 'Historias que conectan. Videos que inspiran.',
            accentColor: '#A882FF',
            backgroundColor: '#090B12',
          }}
        />
        <Composition
          id="IntroVertical"
          component={BrandIntro}
          durationInFrames={180}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{
            kicker: 'Creative Studio',
            title: 'Cada historia cuenta',
            subtitle: 'Imágenes, ritmo y emoción en cada segundo.',
            accentColor: '#A882FF',
            backgroundColor: '#090B12',
          }}
        />
      </Folder>

      <Folder name="Promocionales">
        <Composition
          id="PromoVertical"
          component={SocialPromo}
          durationInFrames={450}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{
            brand: 'Tu marca',
            headline: 'Haz que te recuerden',
            feature1: 'Diseño que conecta',
            feature2: 'Mensajes que se sienten y se comparten.',
            cta: 'Comienza hoy',
            accentColor: '#A882FF',
            backgroundColor: '#090B12',
          }}
        />
      </Folder>

      <Folder name="Contenido">
        <Composition
          id="MediaVertical"
          component={MediaVideo}
          durationInFrames={300}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{
            label: 'Una historia visual',
            headline: 'Tu contenido, en primer plano',
            caption: 'Agrega clips, música y tu propio mensaje.',
            videoSrc: '',
            musicSrc: '',
            muteVideo: true,
            accentColor: '#A882FF',
          }}
        />
        <Composition
          id="MediaHorizontal"
          component={MediaVideo}
          durationInFrames={300}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={{
            label: 'Producción audiovisual',
            headline: 'Cuenta algo memorable',
            caption: 'Edita las propiedades y utiliza tu propio material.',
            videoSrc: '',
            musicSrc: '',
            muteVideo: true,
            accentColor: '#A882FF',
          }}
        />
      </Folder>

      <Folder name="Documentales">
        <Composition
          id="TigreDeAlicaCaricaturaVertical"
          component={TigreDeAlicaCaricatura}
          durationInFrames={2400}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{
            accentColor: '#9a3531',
            characterLabel: 'El Tigre de Álica',
            useCharacterGif: false,
            characterGifSrc: 'images/tigre-de-alica/tigre-animado.gif',
            historicalPortraitSrc: 'history/manuel-lozada/loc-portrait.jpg',
            showHistoricalPortrait: true,
            musicSrc: '',
            narrationSrc: '',
          }}
        />
        <Composition
          id="TigreDeAlicaCaricaturaHorizontal"
          component={TigreDeAlicaCaricatura}
          durationInFrames={2400}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={{
            accentColor: '#9a3531',
            characterLabel: 'El Tigre de Álica',
            useCharacterGif: false,
            characterGifSrc: 'images/tigre-de-alica/tigre-animado.gif',
            historicalPortraitSrc: 'history/manuel-lozada/loc-portrait.jpg',
            showHistoricalPortrait: true,
            musicSrc: '',
            narrationSrc: '',
          }}
        />

        <Composition
          id="TigreDeAlicaEditorialVertical"
          component={TigreDeAlicaEditorial}
          durationInFrames={2400}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{
            portraitSrc: 'history/manuel-lozada/loc-portrait.jpg',
            showPortrait: true,
            musicSrc: '',
            narrationSrc: '',
            accentColor: '#dd4739',
          }}
        />
        <Composition
          id="TigreDeAlicaEditorialHorizontal"
          component={TigreDeAlicaEditorial}
          durationInFrames={2400}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={{
            portraitSrc: 'history/manuel-lozada/loc-portrait.jpg',
            showPortrait: true,
            musicSrc: '',
            narrationSrc: '',
            accentColor: '#dd4739',
          }}
        />

        <Composition
          id="TigreDeAlicaVertical"
          component={TigreDeAlica}
          durationInFrames={2400}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{
            showArchivePortrait: true,
            portraitSrc: 'history/manuel-lozada/loc-portrait.jpg',
            narrationSrc: '',
            musicSrc: '',
            accentColor: '#d4ad76',
          }}
        />
        <Composition
          id="TigreDeAlicaHorizontal"
          component={TigreDeAlica}
          durationInFrames={2400}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={{
            showArchivePortrait: true,
            portraitSrc: 'history/manuel-lozada/loc-portrait.jpg',
            narrationSrc: '',
            musicSrc: '',
            accentColor: '#d4ad76',
          }}
        />
      </Folder>

      <Folder name="Cafe-Casa-Jimenez">
        <Composition
          id="CasaJimenezHorizontal"
          component={CafeCasaJimenez}
          durationInFrames={750}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={{
            usePhotographs: true,
            assetFolder: 'images/casa-jimenez',
            musicSrc: 'audio/casa-jimenez/banda-original.mp3',
            brandName: 'CASA JIMÉNEZ',
            tagline: 'Tradición Familiar',
            useVideoOpening: true,
            aromaVideoSrc: 'videos/casa-jimenez/01-aroma.mp4',
            motionIntensity: 1,
          }}
        />
        <Composition
          id="CasaJimenezVertical"
          component={CafeCasaJimenez}
          durationInFrames={750}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{
            usePhotographs: true,
            assetFolder: 'images/casa-jimenez',
            musicSrc: '',
            brandName: 'CASA JIMÉNEZ',
            tagline: 'Tradición Familiar',
            useVideoOpening: true,
            aromaVideoSrc: 'videos/casa-jimenez/01-aroma.mp4',
            motionIntensity: 1,
          }}
        />
      </Folder>

      <Folder name="Portadas">
        <Still
          id="PortadaCuadrada"
          component={SquareCover}
          width={1080}
          height={1080}
          defaultProps={{
            eyebrow: 'Remotion Studio',
            title: 'El poder de una idea',
            subtitle: 'Portada editable para redes sociales.',
            accentColor: '#A882FF',
            backgroundColor: '#090B12',
          }}
        />
      </Folder>
    </>
  );
};
