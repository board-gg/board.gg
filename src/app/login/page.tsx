'use client'

import styled from "@emotion/styled";

import LoginForm from "../components/login/loginform";

const Login = () => {

    return(
        <LoginLayout>
            <LoginForm />
        </LoginLayout>
    )

}

export default Login;

const LoginLayout = styled.div`
    max-width : 600px;
    width : 100%;
    background-color : white;
    height : 100vh;
    display : flex;
    justify-content : center;
    align-items : center;
    flex-direction : column;
` 
