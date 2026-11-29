type Field<Model, Key extends PropertyKey> = Model extends unknown
  ? Key extends keyof Model ? Model[Key] : undefined
  : never;

export type PageBlockModel<Model, Keys extends PropertyKey> = {
  [Key in Keys]: Field<Model, Key>;
};
