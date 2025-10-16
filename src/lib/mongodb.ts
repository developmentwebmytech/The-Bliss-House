// import mongoose from "mongoose"

// const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/inox-store"

// if (!MONGODB_URI) {
//   throw new Error("Please define the MONGODB_URI environment variable")
// }

// let cached = global.mongoose

// if (!cached) {
//   cached = global.mongoose = { conn: null, promise: null }
// }

// export async function  connectDB() {
//   if (cached.conn) {
//     return cached.conn
//   }

//   if (!cached.promise) {
//     const opts = {
//       bufferCommands: false,
//     }

//     cached.promise = mongoose.connect(MONGODB_URI, opts).then((mongoose) => {
//       return mongoose
//     })
//   }

//   try {
//     cached.conn = await cached.promise
//   } catch (e) {
//     cached.promise = null
//     throw e
//   }

//   return cached.conn
// }
import mongoose from "mongoose"

const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://localhost:27017/inox-store"

if (!MONGODB_URI) {
  throw new Error("Please define the MONGODB_URI environment variable")
}

// ✅ Define cache interface for TypeScript
interface MongooseGlobal {
  conn: typeof mongoose | null
  promise: Promise<typeof mongoose> | null
}

// ✅ Attach to globalThis for hot-reload safe caching
declare global {
  // eslint-disable-next-line no-var
  var _mongoose: MongooseGlobal | undefined
}

let cached = global._mongoose

if (!cached) {
  cached = global._mongoose = { conn: null, promise: null }
}

export async function connectDB() {
  if (cached.conn) {
    return cached.conn
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
    }

    cached.promise = mongoose.connect(MONGODB_URI, opts).then((mongoose) => {
      // ✅ Prevent future StrictPopulateError globally
      mongoose.set("strictPopulate", false)
      return mongoose
    })
  }

  try {
    cached.conn = await cached.promise
  } catch (e) {
    cached.promise = null
    throw e
  }

  return cached.conn
}
