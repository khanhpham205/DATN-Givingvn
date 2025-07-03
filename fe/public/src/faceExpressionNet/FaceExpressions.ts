export const FACE_EXPRESSION_LABELS = ['neutral', 'happy', 'sad', 'angry', 'fearful', 'disgusted', 'surprised']

export interface IFaceExpressionProbabilities {
  neutral: number;
  happy: number;
  sad: number;
  angry: number;
  fearful: number;
  disgusted: number;
  surprised: number;
}

export class FaceExpressions implements IFaceExpressionProbabilities {
  public neutral!: number
  public happy!: number
  public sad!: number
  public angry!: number
  public fearful!: number
  public disgusted!: number
  public surprised!: number

  constructor(probabilities: number[] | Float32Array) {
    if (probabilities.length !== 7) {
      throw new Error(`FaceExpressions.constructor - expected probabilities.length to be 7, have: ${probabilities.length}`)
    }

    FACE_EXPRESSION_LABELS.forEach((expression, idx) => {
      (this as any)[expression] = Number(probabilities[idx])
    })
  }

  asSortedArray() {
    return FACE_EXPRESSION_LABELS
      .map(expression => ({ expression, probability: (this as any)[expression] as number }))
      .sort((e0, e1) => e1.probability - e0.probability)
  }
}