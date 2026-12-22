// The same arithmetic everywhere. Browsers may round sin, cos and friends differently in the last digit, and a last digit is enough
// to turn a parry into a wound a minute later. + - * / and sqrt are exact by law, so everything here is made of those.
// Files that decide a fight import this under the name Math and never notice: import { Exact as Math } from './exact.js'
const N = globalThis.Math,
  PIO2_1 = 1.5707963267341256,
  PIO2_1T = 6.077100506506192e-11;
const kSin = (x) => {
  const z = x * x;
  return (
    x +
    x *
      z *
      (-0.16666666666666632 +
        z *
          (0.00833333333332249 +
            z *
              (-0.0001984126982985795 +
                z * (0.0000027557313707070068 + z * (-2.5050760253406863e-8 + z * 1.58969099521155e-10)))))
  );
};
const kCos = (x) => {
  const z = x * x;
  return (
    1 -
    0.5 * z +
    z *
      z *
      (0.0416666666666666 +
        z *
          (-0.001388888888887411 +
            z *
              (0.00002480158728947673 + z * (-2.7557314351390663e-7 + z * (2.087572321298175e-9 + z * -1.1359647557788195e-11)))))
  );
};
const turn = (x, k) => {
  // whole quarter turns off the front, then one of two short sums
  const n = N.round(x / 1.5707963267948966),
    r = x - n * PIO2_1 - n * PIO2_1T;
  switch ((((n + k) % 4) + 4) % 4) {
    case 0:
      return kSin(r);
    case 1:
      return kCos(r);
    case 2:
      return -kSin(r);
    default:
      return -kCos(r);
  }
};
const AT = [
  0.3333333333333293, -0.19999999999876483, 0.14285714272503466, -0.11111110405462356, 0.09090887133436507, -0.0769187620504483,
  0.06661073137387531, -0.058335701337905735, 0.049768779946159324, -0.036531572744216916, 0.016285820115365782,
];
const atan = (x) => {
  if (x < 0) return -atan(-x);
  let b = 0;
  if (x > 2.4375) ((b = 1.5707963267948966), (x = -1 / x));
  else if (x > 1.1875) ((b = 0.982793723247329), (x = (x - 1.5) / (1 + 1.5 * x)));
  else if (x > 0.6875) ((b = 0.7853981633974483), (x = (x - 1) / (x + 1)));
  else if (x > 0.4375) ((b = 0.4636476090008061), (x = (2 * x - 1) / (2 + x)));
  const z = x * x;
  let s = 0;
  for (let i = 10; i >= 0; i--) s = s * z + AT[i];
  return b + (x - x * z * s);
};
const atan2 = (y, x) => {
  if (x === 0) return y > 0 ? N.PI / 2 : y < 0 ? -N.PI / 2 : 0;
  const a = atan(y / x);
  return x > 0 ? a : y >= 0 ? a + N.PI : a - N.PI;
};
const exp = (x) => {
  const n = N.round(x / 0.6931471805599453),
    r = x - n * 0.6931471805599453;
  let s = 1;
  for (let i = 14; i > 0; i--) s = 1 + (s * r) / i;
  for (let i = N.abs(n); i > 0; i--) s = n > 0 ? s * 2 : s / 2;
  return s;
};
export const Exact = {
  PI: N.PI,
  abs: N.abs,
  min: N.min,
  max: N.max,
  floor: N.floor,
  ceil: N.ceil,
  round: N.round,
  trunc: N.trunc,
  sign: N.sign,
  sqrt: N.sqrt,
  imul: N.imul,
  sin: (x) => turn(x, 0),
  cos: (x) => turn(x, 1),
  tan: (x) => turn(x, 0) / turn(x, 1),
  atan,
  atan2,
  exp,
  hypot: (a, b, c = 0) => N.sqrt(a * a + b * b + c * c),
};
