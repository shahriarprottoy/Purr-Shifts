export const colors = {
  bg: '#FBF6F0',
  card: '#FFFFFF',
  ink: '#2A2238',
  sub: '#6E6680',
  faint: '#A39DB0',
  line: '#EFE8E0',
  primary: '#F2784B',
  primaryDark: '#D9602F',
  primarySoft: '#FFEDE3',
  green: '#1C9A73',
  greenSoft: '#E1F5EE',
  red: '#E5484D',
  redSoft: '#FDECEC',
  amber: '#C9820F',
  amberSoft: '#FFF3D9',
  purple: '#6A55E0',
  purpleSoft: '#F0EDFF',
  grey: '#8A8496',
  greySoft: '#F2EFF4',
};

export const font = {
  regular: 'Nunito_400Regular',
  semibold: 'Nunito_600SemiBold',
  bold: 'Nunito_700Bold',
  black: 'Nunito_800ExtraBold',
} as const;

export type Weight = keyof typeof font;

export const shadow = {
  boxShadow: '0px 6px 20px rgba(42, 34, 56, 0.08)',
} as const;

export const shadowStrong = {
  boxShadow: '0px 12px 28px rgba(42, 34, 56, 0.16)',
} as const;
