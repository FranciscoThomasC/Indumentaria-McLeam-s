import { ColumnOptions } from "typeorm";

export const nameCategorySchema : ColumnOptions = {
    type: "varchar",
    length: 60
} as const


export const displayOrderCategorySchema : ColumnOptions = {
    type: "int",
    nullable: true      // vacío = se ordena por su id
} as const
