import { TextField, Button, Container, Typography, Stack, Link } from '@mui/material';
import { useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router';

function Join() {
  const navigate = useNavigate();
  const serverUrl = import.meta.env.VITE_SERVER_URL;
  const [userId, setUserId] = useState();
  const [pwd, setPwd] = useState();
  const [userName, setUserName] = useState();

  return (
    <Container maxWidth="xs">
      <Stack spacing={2.5}>
        <Typography variant="h4" textAlign="center">
          회원가입
        </Typography>

        <TextField value={userId} onChange={e => setUserId(e.target.value)} label="아이디" autoComplete="아이디" fullWidth />
        <TextField value={pwd} onChange={e => setPwd(e.target.value)} label="비밀번호" type="password" autoComplete="비밀번호" fullWidth />
        <TextField value={userName} onChange={e => setUserName(e.target.value)} label="이름" autoComplete="이름" fullWidth />

        <Button variant="contained" fullWidth onClick={()=>{
          fetch(`${serverUrl}/user/join`, {
            method : "POST",
            headers : {"Content-type" : "application/json"},
            body : JSON.stringify({userId, pwd, userName})
          })
            .then(res => res.json())
            .then(data => {
              alert(data.message);
              if(data.success){
                navigate("/");
              }
            });
        }}>
          회원가입
        </Button>

        <Typography variant="body2" textAlign="center">
          이미 회원이라면?{' '}
          <Link component={RouterLink} to="/">
            로그인
          </Link>
        </Typography>
      </Stack>
    </Container>
  );
}

export default Join;