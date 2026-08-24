if(!process.env.PORT)
{
    throw new Error("PORT has not been defined in environmental variable");
}
if(!process.env.MONGODB_URI)
{
    throw new Error("MongoDB URI has not been defined in environmental variable")
}
const config={
    PORT:process.env.PORT,
    MONGODB_URI:process.env.MONGODB_URI
}
module.exports=config;