# Linux Commands

```
naim@naimsubunbtu:~$ mkdir test
naim@naimsubunbtu:~$ cd test
naim@naimsubunbtu:~/test$ touch hello.txt
naim@naimsubunbtu:~/test$ ll
total 8
drwxrwxr-x  2 naim naim 4096 Dec  4 12:36 ./
drwxr-x--- 28 naim naim 4096 Dec  4 12:35 ../
-rw-rw-r--  1 naim naim    0 Dec  4 12:36 hello.txt
naim@naimsubunbtu:~/test$ chmod u+x hello.txt
naim@naimsubunbtu:~/test$ ll
total 8
drwxrwxr-x  2 naim naim 4096 Dec  4 12:36 ./
drwxr-x--- 28 naim naim 4096 Dec  4 12:35 ../
-rwxrw-r--  1 naim naim    0 Dec  4 12:36 hello.txt*
naim@naimsubunbtu:~/test$ chmod u-x hello.txt
naim@naimsubunbtu:~/test$ ll
total 8
drwxrwxr-x  2 naim naim 4096 Dec  4 12:36 ./
drwxr-x--- 28 naim naim 4096 Dec  4 12:35 ../
-rw-rw-r--  1 naim naim    0 Dec  4 12:36 hello.txt
naim@naimsubunbtu:~/test$ chomd 700 hello.txt
Command 'chomd' not found, did you mean:
  command 'chmod' from deb coreutils-from-gnu (0.0.0~ubuntu25)
  command 'chmod' from deb coreutils-from-uutils (0.0.0~ubuntu25)
  command 'chmod' from deb coreutils-from-busybox (0.0.0~ubuntu25)
  command 'chmod' from deb coreutils-from-toybox (0.0.0~ubuntu25)
Try: sudo apt install <deb name>
naim@naimsubunbtu:~/test$ chmod 700 hello.txt
naim@naimsubunbtu:~/test$ ll
total 8
drwxrwxr-x  2 naim naim 4096 Dec  4 12:36 ./
drwxr-x--- 28 naim naim 4096 Dec  4 12:35 ../
-rwx------  1 naim naim    0 Dec  4 12:36 hello.txt*
naim@naimsubunbtu:~/test$ chmod 700 700  hello.txt
chmod: cannot access '700': No such file or directory
naim@naimsubunbtu:~/test$ chmod 770 hello.txt
naim@naimsubunbtu:~/test$ ll
total 8
drwxrwxr-x  2 naim naim 4096 Dec  4 12:36 ./
drwxr-x--- 28 naim naim 4096 Dec  4 12:35 ../
-rwxrwx---  1 naim naim    0 Dec  4 12:36 hello.txt*
naim@naimsubunbtu:~/test$ chmod 000 hello.txt
naim@naimsubunbtu:~/test$ ll
total 8
drwxrwxr-x  2 naim naim 4096 Dec  4 12:36 ./
drwxr-x--- 28 naim naim 4096 Dec  4 12:35 ../
----------  1 naim naim    0 Dec  4 12:36 hello.txt
naim@naimsubunbtu:~/test$ chmod 664  hello.txt
naim@naimsubunbtu:~/test$ ll
total 8
drwxrwxr-x  2 naim naim 4096 Dec  4 12:36 ./
drwxr-x--- 28 naim naim 4096 Dec  4 12:35 ../
-rw-rw-r--  1 naim naim    0 Dec  4 12:36 hello.txt
naim@naimsubunbtu:~/test$ man
What manual page do you want?
For example, try 'man man'.
naim@naimsubunbtu:~/test$ man man
man: can't resolve man7/groff_man.7
naim@naimsubunbtu:~/test$ chown root hello.txt
chown: changing ownership of 'hello.txt': Operation not permitted (os error 1)
naim@naimsubunbtu:~/test$ ll
total 8
drwxrwxr-x  2 naim naim 4096 Dec  4 12:36 ./
drwxr-x--- 28 naim naim 4096 Dec  4 12:35 ../
-rw-rw-r--  1 naim naim    0 Dec  4 12:36 hello.txt
naim@naimsubunbtu:~/test$ sudo chown root hello.txt
[sudo] Swipe your right index finger across the fingerprint reader
[sudo error] Swipe was too short, try again
[sudo error] Failed to match fingerprint
[sudo: authenticate] Password:
naim@naimsubunbtu:~/test$ ll
total 8
drwxrwxr-x  2 naim naim 4096 Dec  4 12:36 ./
drwxr-x--- 28 naim naim 4096 Dec  4 12:35 ../
-rw-rw-r--  1 root naim    0 Dec  4 12:36 hello.txt
naim@naimsubunbtu:~/test$ cat hello.txt
naim@naimsubunbtu:~/test$ sudo cat hello.txt
naim@naimsubunbtu:~/test$ sudo chmod 700 hello.txt
naim@naimsubunbtu:~/test$ ll
total 8
drwxrwxr-x  2 naim naim 4096 Dec  4 12:36 ./
drwxr-x--- 28 naim naim 4096 Dec  4 12:35 ../
-rwx------  1 root naim    0 Dec  4 12:36 hello.txt*
naim@naimsubunbtu:~/test$ cat hello.txt
cat: hello.txt: Permission denied
naim@naimsubunbtu:~/test$ sudo cat hello.txt
naim@naimsubunbtu:~/test$ sudo nano hello.txt
naim@naimsubunbtu:~/test$ sudo cat hello.txt
This is naimur speaking
naim@naimsubunbtu:~/test$ sudo chown naim hello.txt
naim@naimsubunbtu:~/test$ ll
total 12
drwxrwxr-x  2 naim naim 4096 Dec  4 18:16 ./
drwxr-x--- 28 naim naim 4096 Dec  4 12:35 ../
-rwx------  1 naim naim   24 Dec  4 18:16 hello.txt*
naim@naimsubunbtu:~/test$ echo Learning DevOps > hello.txt
naim@naimsubunbtu:~/test$ cat hello.txt
Learning DevOps
naim@naimsubunbtu:~/test$ ll
total 12
drwxrwxr-x  2 naim naim 4096 Dec  4 18:16 ./
drwxr-x--- 28 naim naim 4096 Dec  4 12:35 ../
-rwx------  1 naim naim   16 Dec  4 18:18 hello.txt*
naim@naimsubunbtu:~/test$ ll > hello.txt
naim@naimsubunbtu:~/test$ ll
total 12
drwxrwxr-x  2 naim naim 4096 Dec  4 18:16 ./
drwxr-x--- 28 naim naim 4096 Dec  4 12:35 ../
-rwx------  1 naim naim  152 Dec  4 18:20 hello.txt*
naim@naimsubunbtu:~/test$ cat hello.txt
total 8
drwxrwxr-x  2 naim naim 4096 Dec  4 18:16 ./
drwxr-x--- 28 naim naim 4096 Dec  4 12:35 ../
-rwx------  1 naim naim    0 Dec  4 18:20 hello.txt*
naim@naimsubunbtu:~/test$ echo hello devops >> hello.txt
naim@naimsubunbtu:~/test$ cat hello.txt
total 8
drwxrwxr-x  2 naim naim 4096 Dec  4 18:16 ./
drwxr-x--- 28 naim naim 4096 Dec  4 12:35 ../
-rwx------  1 naim naim    0 Dec  4 18:20 hello.txt*
hello devops


```
