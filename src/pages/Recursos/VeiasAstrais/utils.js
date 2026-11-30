import * as Yup from 'yup';
import {
  nomeSchema,
  campoCurtoSchema,
  descricaoSchema,
  urlImagemSchema,
} from 'common/utils/yupSchemas';

export const VEIA_ASTRAL_SCHEMA = Yup.object({
  nome: nomeSchema,
  linkImagem: urlImagemSchema,
  universo: Yup.string(),
  divindade: Yup.string(),
  requisitos: Yup.array().of(Yup.string()),
  descricao: descricaoSchema,
  aprimoramento: descricaoSchema,
  custo: campoCurtoSchema,
  nivel: Yup.number()
    .integer('Nível deve ser um número inteiro')
    .nullable()
    .transform((value, originalValue) => (originalValue === '' ? null : value)),
  posicao: Yup.object({
    x: Yup.number()
      .typeError('Coordenada X deve ser um número válido')
      .required('Coordenada X é obrigatória'),
    y: Yup.number()
      .typeError('Coordenada Y deve ser um número válido')
      .required('Coordenada Y é obrigatória'),
    z: Yup.number()
      .typeError('Coordenada Z deve ser um número válido')
      .required('Coordenada Z é obrigatória'),
  }),
});

export const VEIA_ASTRAL_INITIAL_VALUES = {
  nome: '',
  linkImagem: '',
  universo: '',
  divindade: '',
  requisitos: [],
  descricao: '',
  aprimoramento: '',
  custo: '',
  nivel: '',
  posicao: {
    x: 0,
    y: 0,
    z: 0,
  },
};

export const getRequisitosIds = veiaAstral =>
  veiaAstral?.requisitos ??
  (veiaAstral?.requisito ? [veiaAstral.requisito] : []);
