function detectFile(path){

    if(!path)
        throw new Error("Path missing");
    
    if(path.endsWith(".csv"))
        return "CSV";
    
    if(path.endsWith(".pdf"))
        return "RESUME";
    
    if(path.endsWith(".json"))
        return "CONFIG";
    
    throw new Error("Unsupported file");
    
}
    
module.exports=detectFile;