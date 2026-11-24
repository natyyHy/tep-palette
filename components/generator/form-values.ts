import type { KitRequest } from "@/lib/form-schema";

/** Estado do formulário na tela (texto cru); vira KitRequest depois de validado. */
export interface FormValues {
  projectType: string;
  segment: string;
  audience: string;
  feelings: string[];
  avoidColors: string;
  description: string;
}

export const emptyForm: FormValues = {
  projectType: "",
  segment: "",
  audience: "",
  feelings: [],
  avoidColors: "",
  description: "",
};

export const formFromRequest = (r: KitRequest): FormValues => ({
  ...r,
  avoidColors: r.avoidColors ?? "",
  description: r.description ?? "",
});
