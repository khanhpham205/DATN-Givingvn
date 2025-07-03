/* eslint-disable @typescript-eslint/no-unused-vars */
import { FaceDetection } from '../classes/FaceDetection';
import { FaceLandmarks } from '../classes/FaceLandmarks';
import { FaceLandmarks68 } from '../classes/FaceLandmarks68';
import { isWithFaceDetection, WithFaceDetection } from './WithFaceDetection';

export type WithFaceLandmarks<
  TSource extends WithFaceDetection<{}>,
  TFaceLandmarks extends FaceLandmarks = FaceLandmarks68
> = TSource & {
  landmarks: TFaceLandmarks
  unshiftedLandmarks: TFaceLandmarks
  alignedRect: FaceDetection
};

export function isWithFaceLandmarks(obj: Record<string, any>): boolean 
{

  const a1 = obj['landmarks'] instanceof FaceLandmarks; 
  const a2 = obj['unshiftedLandmarks'] instanceof FaceLandmarks; 
  const a3 = obj['alignedRect'] instanceof FaceDetection; 

  const a = !!obj && !!obj['landmarks'] && isWithFaceDetection(obj) && a1 && a2 && a3;
  return a;
}

export function extendWithFaceLandmarks<
  TSource extends WithFaceDetection<{}>,
  TFaceLandmarks extends FaceLandmarks = FaceLandmarks68
> (
  sourceObj: TSource,
  unshiftedLandmarks: TFaceLandmarks
): WithFaceLandmarks<TSource, TFaceLandmarks> {

  const { box: shift } = sourceObj.detection
  const landmarks = unshiftedLandmarks.shiftBy<TFaceLandmarks>(shift.x, shift.y)

  const rect = landmarks.align()
  const { imageDims } = sourceObj.detection
  const alignedRect = new FaceDetection(sourceObj.detection.score, rect.rescale(imageDims.reverse()), imageDims)

  const extension = {
    landmarks,
    unshiftedLandmarks,
    alignedRect
  }

  return Object.assign({}, sourceObj, extension)
}