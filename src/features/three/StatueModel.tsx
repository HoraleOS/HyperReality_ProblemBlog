import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { KTX2Loader } from 'three-stdlib';
import { Box3, Vector3, type Group } from 'three';
import { statueController } from './statueController';
import { MODEL_URL } from './config';

const TARGET_HEIGHT = 2.35;
const FLOOR_Y = -1.15;
const BASE_ROTATION_Y = Math.PI;

useGLTF.setDecoderPath('/draco/');
let ktx2Loader: KTX2Loader | null = null;

type Props = {
  onReady: () => void;
};

export function StatueModel({ onReady }: Props) {
  const gl = useThree((state) => state.gl);
  const { scene } = useGLTF(MODEL_URL, true, true, (loader) => {
    ktx2Loader ??= new KTX2Loader().setTranscoderPath('/basis/');
    ktx2Loader.detectSupport(gl);
    loader.setKTX2Loader(ktx2Loader);
  });
  const model = useMemo(() => scene.clone(true), [scene]);
  const camera = useThree((state) => state.camera);
  const renderScene = useThree((state) => state.scene);
  const groupRef = useRef<Group>(null);
  const fitRef = useRef<Group>(null);
  const readyRef = useRef(false);

  useEffect(() => {
    if (!fitRef.current) return;

    const box = new Box3().setFromObject(model);
    const size = new Vector3();
    box.getSize(size);
    const center = new Vector3();
    box.getCenter(center);

    const scale = size.y > 0 ? TARGET_HEIGHT / size.y : 1;
    fitRef.current.scale.setScalar(scale);
    fitRef.current.position.set(-center.x * scale, -box.min.y * scale + FLOOR_Y, -center.z * scale);

    let firstFrame = 0;
    let secondFrame = 0;

    firstFrame = window.requestAnimationFrame(() => {
      gl.compile(renderScene, camera);
      gl.render(renderScene, camera);

      secondFrame = window.requestAnimationFrame(() => {
        if (readyRef.current) return;
        readyRef.current = true;
        onReady();
      });
    });

    return () => {
      window.cancelAnimationFrame(firstFrame);
      window.cancelAnimationFrame(secondFrame);
    };
  }, [camera, gl, onReady, renderScene, model]);

  useFrame(() => {
    if (!groupRef.current) return;
    groupRef.current.rotation.x = statueController.rotationX;
    groupRef.current.rotation.y =
      BASE_ROTATION_Y + statueController.rotationY + statueController.spin;
    groupRef.current.rotation.z = statueController.rotationZ;
    groupRef.current.position.set(statueController.offsetX, statueController.offsetY, 0);
    const scale = statueController.modelScale;
    groupRef.current.scale.setScalar(scale > 0 ? scale : 1);
  });

  return (
    <group ref={groupRef}>
      <group ref={fitRef}>
        <primitive object={model} />
      </group>
    </group>
  );
}
