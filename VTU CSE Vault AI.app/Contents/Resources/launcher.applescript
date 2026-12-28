-- The Mac side of the Vault: a click opens its window, Quit closes the window and stops the local server.
-- The work is done by vault.sh, beside this script in Contents/Resources.
on vault(what)
	return do shell script quoted form of (POSIX path of (path to me) & "Contents/Resources/vault.sh") & " " & what
end vault

on openVault()
	try
		vault("start")
	on error why
		activate
		display alert "The Vault could not open" message why
		quit
	end try
end openVault

on run
	openVault()
end run

on reopen
	openVault()
end reopen

on idle
	try
		vault("alive")
	on error
		quit
	end try
	return 3
end idle

on quit
	try
		vault("stop")
	end try
	continue quit
end quit
