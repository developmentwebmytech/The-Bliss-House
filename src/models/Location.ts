 import  { Schema, model, models } from "mongoose"

const countrySchema = new Schema({
  name: { type: String, required: true, unique: true },
  code: { type: String, required: true, unique: true },
}, { timestamps: true })

const stateSchema = new Schema({
  name: { type: String, required: true },
  code: { type: String, required: true },
  country: { type: Schema.Types.ObjectId, ref: "Country", required: true },
  countryName: { type: String, required: true },
}, { timestamps: true })

const cityTownSchema = new Schema({
  name: { type: String, required: true },
  state: { type: Schema.Types.ObjectId, ref: "State", required: true },
  stateName: { type: String, required: true },
  country: { type: Schema.Types.ObjectId, ref: "Country", required: true },
  countryName: { type: String, required: true },
}, { timestamps: true })

export const Country = models.Country || model("Country", countrySchema)
export const State = models.State || model("State", stateSchema)
export const CityTown = models.CityTown || model("CityTown", cityTownSchema)