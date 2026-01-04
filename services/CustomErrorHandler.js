class CustomErrorHandler extends Error {

    constructor(status, message) {
        super(message);
        this.status = status;
        this.message = message;

    }


    static alreadyExists(message = 'Resource already exists') {
        return new CustomErrorHandler(409, message);
    }

     static wrongCredentials(message = 'Username or password is incorrect') {
        return new CustomErrorHandler(401, message);
    }

    static unAuthorized(message = 'Unauthorized access') {
        return new CustomErrorHandler(401, message);
    }

    static notFound(message = 'Resource not found') {
        return new CustomErrorHandler(404, message);
    }

      static serverError(message = 'Internal server error') {
        return new CustomErrorHandler(500, message);
    }
}


export default CustomErrorHandler;