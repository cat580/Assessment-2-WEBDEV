// HOMEPAGE - Close alert banner
if (document.getElementById('closeAlert')) {
    document.getElementById('closeAlert').addEventListener('click', function() {
        document.getElementById('alertBanner').style.display = 'none';
    });
}

// DATABASE PAGE - Load and display breaches
if (document.getElementById('databaseGrid')) {
    var allBreaches = [];

    // Fetch data from JSON file
    fetch('data.json')
        .then(function(response) {
            return response.json();
        })
        .then(function(data) {
            allBreaches = data.breaches;
            showBreaches(allBreaches);
            showStats(allBreaches);
        });

    // Show breaches on page
    function showBreaches(breaches) {
        var grid = document.getElementById('databaseGrid');
        var html = '';
        
        for (var i = 0; i < breaches.length; i++) {
            html += '<div class="breach-card">';
            html += '<h3>' + breaches[i].company + '</h3>';
            html += '<span class="severity ' + breaches[i].severity + '">' + breaches[i].severity + '</span>';
            html += '<div class="breach-info">';
            html += '<p><strong>Date:</strong> ' + breaches[i].date + '</p>';
            html += '<p><strong>Records:</strong> ' + breaches[i].records.toLocaleString() + '</p>';
            html += '<p><strong>Type:</strong> ' + breaches[i].type + '</p>';
            html += '<p><strong>Data:</strong> ' + breaches[i].dataCompromised.join(', ') + '</p>';
            html += '</div></div>';
        }
        
        grid.innerHTML = html;
    }

    // Show statistics
    function showStats(breaches) {
        var total = 0;
        for (var i = 0; i < breaches.length; i++) {
            total += breaches[i].records;
        }
        
        document.getElementById('totalBreaches').textContent = breaches.length;
        document.getElementById('totalRecords').textContent = total.toLocaleString();
    }

    // Filter breaches
    function filterBreaches() {
        var searchText = document.getElementById('searchInput').value.toLowerCase();
        var severity = document.getElementById('severityFilter').value;
        var filtered = [];

        for (var i = 0; i < allBreaches.length; i++) {
            var breach = allBreaches[i];
            var matchSearch = breach.company.toLowerCase().includes(searchText) || breach.type.toLowerCase().includes(searchText);
            var matchSeverity = severity === 'all' || breach.severity === severity;
            
            if (matchSearch && matchSeverity) {
                filtered.push(breach);
            }
        }

        showBreaches(filtered);
    }

    document.getElementById('searchInput').addEventListener('input', filterBreaches);
    document.getElementById('severityFilter').addEventListener('change', filterBreaches);
}

// CHECK PAGE - Check if data is compromised
if (document.getElementById('checkBtn')) {
    document.getElementById('checkBtn').addEventListener('click', function() {
        var input = document.getElementById('checkInput').value.trim();
        var resultDiv = document.getElementById('checkResult');

        if (!input) {
            resultDiv.className = 'check-result danger';
            resultDiv.textContent = 'Please enter an email or username.';
            resultDiv.classList.remove('hidden');
            return;
        }

        fetch('data.json')
            .then(function(response) {
                return response.json();
            })
            .then(function(data) {
                var found = [];
                
                for (var i = 0; i < data.breaches.length; i++) {
                    var users = data.breaches[i].affectedUsers;
                    for (var j = 0; j < users.length; j++) {
                        if (users[j].toLowerCase().includes(input.toLowerCase())) {
                            found.push(data.breaches[i]);
                            break;
                        }
                    }
                }

                if (found.length > 0) {
                    resultDiv.className = 'check-result danger';
                    resultDiv.innerHTML = '<h3>⚠️ Data Found in ' + found.length + ' Breach(es)</h3>' +
                        '<p><strong>Action:</strong> Change your passwords immediately!</p>';
                } else {
                    resultDiv.className = 'check-result safe';
                    resultDiv.innerHTML = '<h3>✅ No Breaches Found</h3>' +
                        '<p>Your data was not found in our database.</p>';
                }
                
                resultDiv.classList.remove('hidden');
            });
    });
}
